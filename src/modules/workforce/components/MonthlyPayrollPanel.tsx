import { useMemo, useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { usePayroll, usePayrollAction } from "@/modules/workforce/hooks/usePayroll";
import type { PayrollRow } from "@/services/workforce/payrollService";
import type { Tone } from "@/types/common";
import type { WorkerKind } from "@/types/workforce";
import styles from "./MonthlyPayrollPanel.module.css";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function thisMonth(): string {
  const ist = new Date(Date.now() + 330 * 60000);
  return `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, "0")}`;
}

function statusBadge(row: PayrollRow): { label: string; tone: Tone } {
  if (row.status === "credited") return { label: "Credited", tone: "green" };
  if (row.status === "approved") return row.needsReapproval ? { label: "Changed · re-approve", tone: "red" } : { label: "Approved", tone: "blue" };
  return { label: "Awaiting approval", tone: "amber" };
}

function errText(err: unknown): string {
  return err instanceof Error ? err.message : "Request failed";
}

/**
 * Monthly payroll from the backend payroll engine: salary earned from
 * attendance (eligible / earned days), overtime, rider delivery pay,
 * incentives, deductions and the earned → approved → credited → payable flow.
 */
export function MonthlyPayrollPanel({ kind }: { kind: WorkerKind }) {
  const moduleId = kind === "rider" ? "rider-earn" : "picker-earn";
  const [month, setMonth] = useState(thisMonth());
  const [q, setQ] = useState("");
  const { data, isLoading, isError, refetch } = usePayroll(kind, month, q.trim() || undefined);
  const actions = usePayrollAction(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canApprove = can(moduleId, "approve");
  const canEdit = can(moduleId, "edit");
  const [busy, setBusy] = useState<string | null>(null);
  const [adjustFor, setAdjustFor] = useState<PayrollRow | null>(null);
  const [adjLabel, setAdjLabel] = useState("");
  const [adjAmount, setAdjAmount] = useState("");

  const kpis = useMemo(() => {
    const t = data?.totals;
    if (!t) return [];
    return [
      { label: "Earned", value: inr(t.earned) },
      { label: "Approved", value: inr(t.approved) },
      { label: "Credited", value: inr(t.credited) },
      { label: "Payable now", value: inr(t.payable), color: t.payable ? "var(--amber-tx)" : undefined },
      { label: "OT pay", value: inr(t.otEarned) },
      { label: "Awaiting approval", value: String(t.pendingApproval), color: t.pendingApproval ? "var(--amber-tx)" : undefined },
    ];
  }, [data]);

  const run = (id: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(id);
    fn()
      .then(() => pushToast(ok, "success"))
      .catch((err) => pushToast(errText(err), "error"))
      .finally(() => setBusy(null));
  };

  const submitAdjustment = () => {
    if (!adjustFor) return;
    const amount = Number(adjAmount);
    if (!adjLabel.trim() || !Number.isFinite(amount) || amount === 0) {
      pushToast("Enter a reason and a non-zero amount (negative for a deduction)", "error");
      return;
    }
    const row = adjustFor;
    run(
      `${row.userId}-adjust`,
      () => actions.adjust.mutateAsync({ userId: row.userId, month, label: adjLabel.trim(), amount }),
      `Adjustment saved for ${row.name}`,
    );
    setAdjustFor(null);
    setAdjLabel("");
    setAdjAmount("");
  };

  const rules = data?.rows[0]?.rules;
  const sample = data?.rows[0];

  return (
    <div className={styles.wrap}>
      <Card className={styles.toolbar}>
        <label className={styles.field}>
          <span>Month</span>
          <input
            type="month"
            className={styles.month}
            value={month}
            max={thisMonth()}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
          />
        </label>
        <label className={styles.field} style={{ flex: 1 }}>
          <span>Search</span>
          <input className={styles.search} placeholder="Name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </Card>

      <Card className={styles.policy}>
        <div className={styles.policyTitle}>How {kind === "rider" ? "rider" : "picker"} pay is worked out</div>
        <p className={styles.policyBody}>
          {sample ? (
            <>
              {sample.salary > 0 ? (
                <>
                  Base salary <strong>{inr(sample.salary)}</strong> is earned over <strong>{sample.standardDays}</strong> working days
                  ({inr(sample.dayRate)}/day; the month&apos;s other {sample.weeklyOffs} days are weekly offs paid inside the salary).
                  Earned days = full days + ½ half days + approved leave. Missed eligible days are not paid.{" "}
                </>
              ) : (
                <>No fixed salary rule is active for riders — base salary is ₹0 until one is added in Earning Rules. </>
              )}
              Overtime is paid separately{rules?.overtime ? ` (${rules.overtime})` : " (no active OT rule)"}.
              {kind === "rider"
                ? " Delivery payouts are credited to the wallet at each delivery; incentives and deductions follow the active rules."
                : null}{" "}
              Approve locks the earned amount; Credit pays (approved − already credited) into the wallet.
            </>
          ) : (
            "Values come from attendance, deliveries and the active Earning Rules."
          )}
        </p>
      </Card>

      {isLoading ? (
        <CardSkeleton />
      ) : isError || !data ? (
        <ErrorState message="Couldn't load payroll." onRetry={() => refetch()} />
      ) : (
        <>
          <KpiStrip kpis={kpis} moduleId={moduleId} />
          {data.rows.length === 0 ? (
            <EmptyState title={`No ${kind}s for ${month}`} />
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{kind === "rider" ? "Rider" : "Picker"}</th>
                    <th>Days (earned / eligible)</th>
                    <th>Base earned</th>
                    <th>Overtime</th>
                    {kind === "rider" ? <th>Deliveries</th> : null}
                    {kind === "rider" ? <th>Incentives</th> : null}
                    <th>Deductions</th>
                    <th>Earned</th>
                    <th>Approved</th>
                    <th>Credited</th>
                    <th>Payable</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r) => {
                    const badge = statusBadge(r);
                    return (
                      <tr key={r.userId}>
                        <td>
                          <div className={styles.name}>{r.name}</div>
                          <div className={styles.sub}>{[r.phone, r.store].filter(Boolean).join(" · ") || "—"}</div>
                        </td>
                        <td>
                          <div>
                            {r.earnedDays} / {r.eligibleDays}
                          </div>
                          <div className={styles.sub}>
                            {r.presentDays} full · {r.halfDays} half · {r.leaveDays} leave · {r.absentDays} absent
                          </div>
                        </td>
                        <td>
                          <div>{inr(r.baseEarned)}</div>
                          <div className={styles.sub}>of {inr(r.salary)}</div>
                        </td>
                        <td>
                          <div>{inr(r.otEarned)}</div>
                          <div className={styles.sub}>{r.otHours} h</div>
                        </td>
                        {kind === "rider" ? (
                          <td>
                            <div>{inr(r.deliveryEarnings)}</div>
                            <div className={styles.sub}>{r.deliveries} delivered</div>
                          </td>
                        ) : null}
                        {kind === "rider" ? <td>{inr(r.incentives)}</td> : null}
                        <td>
                          <div>{inr(r.deductions)}</div>
                          {r.attendanceDeduction ? <div className={styles.sub}>+{inr(r.attendanceDeduction)} unpaid days</div> : null}
                          {r.adjustments.length ? (
                            <div className={styles.sub} title={r.adjustments.map((a) => `${a.label}: ${inr(a.amount)}`).join("\n")}>
                              {r.adjustments.length} adjustment{r.adjustments.length === 1 ? "" : "s"} ({inr(r.adjustmentsTotal)})
                            </div>
                          ) : null}
                        </td>
                        <td className={styles.strong}>{inr(r.earned)}</td>
                        <td>{inr(r.approved)}</td>
                        <td>{inr(r.credited)}</td>
                        <td className={styles.strong}>{inr(r.payable)}</td>
                        <td>
                          <Badge label={badge.label} tone={badge.tone} />
                          {r.approvedByName ? <div className={styles.sub}>by {r.approvedByName}</div> : null}
                        </td>
                        <td className={styles.actions}>
                          {canApprove && (r.status === "draft" || r.needsReapproval) ? (
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={busy === `${r.userId}-approve`}
                              onClick={() =>
                                run(`${r.userId}-approve`, () => actions.approve.mutateAsync({ userId: r.userId, month }), `Approved ${inr(r.earned)} for ${r.name}`)
                              }
                            >
                              {r.needsReapproval ? "Re-approve" : "Approve"}
                            </Button>
                          ) : null}
                          {canApprove && r.status === "approved" && !r.needsReapproval && r.payable > 0 ? (
                            <Button
                              size="sm"
                              variant="primary"
                              isLoading={busy === `${r.userId}-credit`}
                              onClick={() =>
                                run(`${r.userId}-credit`, () => actions.credit.mutateAsync({ userId: r.userId, month }), `Credited ${inr(r.payable)} to ${r.name}`)
                              }
                            >
                              Credit {inr(r.payable)}
                            </Button>
                          ) : null}
                          {canEdit && r.status !== "credited" ? (
                            <Button size="sm" variant="ghost" onClick={() => setAdjustFor(r)}>
                              Adjust
                            </Button>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Dialog
        open={Boolean(adjustFor)}
        onOpenChange={(open) => !open && setAdjustFor(null)}
        title={adjustFor ? `Adjust ${adjustFor.name} · ${month}` : "Adjust"}
        description="Bonus or arrears as a positive amount, a deduction as a negative amount. Changes after approval need re-approval."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAdjustFor(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submitAdjustment}>
              Save adjustment
            </Button>
          </>
        }
      >
        <div style={{ marginBottom: 12 }}>
          <FieldLabel>Reason</FieldLabel>
          <Input value={adjLabel} onChange={(e) => setAdjLabel(e.target.value)} placeholder="e.g. Uniform deduction" />
        </div>
        <div>
          <FieldLabel>Amount (₹)</FieldLabel>
          <Input value={adjAmount} onChange={(e) => setAdjAmount(e.target.value)} placeholder="-500 or 1000" inputMode="decimal" />
        </div>
      </Dialog>
    </div>
  );
}
