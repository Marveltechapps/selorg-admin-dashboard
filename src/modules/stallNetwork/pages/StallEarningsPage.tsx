import { useDeferredValue, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import {
  EARNING_STATUS,
  PAYMENT_METHODS,
  RULE_METRICS,
  earningsCsv,
  errorText,
  inr,
  monthLabel,
  payslipHtml,
  stallNetworkApi,
  todayIst,
  type EarningRow,
  type EarningSort,
  type EarningTab,
  type PaymentMethod,
  type RuleMetric,
} from "@/modules/stallNetwork/api";
import { Field, KEY, Pager, Select, Tabs, useAreaOptions } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: [EarningTab, string][] = [
  ["all", "All"],
  ["pending", "Pending approval"],
  ["approved", "Approved"],
  ["on_hold", "On hold"],
  ["paid", "Paid"],
];
const COLUMNS: [EarningSort | null, string][] = [
  ["code", "Earning"],
  ["employeeName", "Employee"],
  [null, "Area / stall"],
  ["fixedSalary", "Fixed salary"],
  ["incentiveTotal", "Incentive"],
  [null, "Deduction"],
  ["total", "Total payable"],
  ["status", "Status"],
];

function save(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

type Pay = { paidOn: string; method: PaymentMethod; reference: string };

export function StallEarningsPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const [period, setPeriod] = useState<string | undefined>(undefined);
  const [tab, setTab] = useState<EarningTab>("all");
  const [q, setQ] = useState("");
  const deferredQ = useDeferredValue(q);
  const [areaId, setAreaId] = useState("");
  const [sort, setSort] = useState<{ by: EarningSort; dir: "asc" | "desc" }>({ by: "code", dir: "asc" });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const filter = { period, tab, q: deferredQ, areaId, sort: sort.by, dir: sort.dir, page, limit };
  const list = useQuery({ queryKey: [...KEY, "earnings", filter], queryFn: () => stallNetworkApi.earnings(filter), refetchInterval: 60_000 });
  const areas = useAreaOptions();
  const shown = list.data?.period ?? period ?? "";

  const [calculating, setCalculating] = useState(false);
  const [breakdown, setBreakdown] = useState<EarningRow | null>(null);
  const [approving, setApproving] = useState<EarningRow | null>(null);
  const [paying, setPaying] = useState<EarningRow | null>(null);
  const [pay, setPay] = useState<Pay>({ paidOn: todayIst(), method: "bank_transfer", reference: "" });
  const [adjusting, setAdjusting] = useState<EarningRow | null>(null);
  const [adjust, setAdjust] = useState({ deduction: "", note: "" });
  const [holding, setHolding] = useState<EarningRow | null>(null);
  const [holdReason, setHoldReason] = useState("");

  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };
  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const calculate = useMutation({
    mutationFn: () => stallNetworkApi.calculateEarnings(shown),
    onSuccess: async (r) => {
      setCalculating(false);
      await refresh(`${monthLabel(r.period)}: ${r.created} new, ${r.recalculated} recalculated${r.locked ? `, ${r.locked} already approved/held/paid left as is` : ""}`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const approve = useMutation({
    mutationFn: () => stallNetworkApi.approveEarning(approving!.id, approving!.updatedAt),
    onSuccess: async (r) => {
      setApproving(null);
      await refresh(`${r.code} approved — ${inr(r.total)} for ${r.employee.name}. The requester has been notified.`);
    },
    onError: (err) => toast(errorText(err, "Couldn't approve the payout. Nothing was changed."), "error"),
  });
  const markPaid = useMutation({
    mutationFn: () => stallNetworkApi.payEarning(paying!.id, { ...pay, reference: pay.reference.trim(), updatedAt: paying!.updatedAt }),
    onSuccess: async (r) => {
      setPaying(null);
      await refresh(`${r.code} marked paid on ${r.paidOn}`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const saveAdjust = useMutation({
    mutationFn: () => stallNetworkApi.adjustEarning(adjusting!.id, { deduction: Number(adjust.deduction), note: adjust.note.trim(), updatedAt: adjusting!.updatedAt }),
    onSuccess: async (r) => {
      setAdjusting(null);
      await refresh(`${r.code} now ${inr(r.total)}`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const hold = useMutation({
    mutationFn: () => stallNetworkApi.holdEarning(holding!.id, { reason: holdReason.trim(), updatedAt: holding!.updatedAt }),
    onSuccess: async (r) => {
      setHolding(null);
      await refresh(`${r.code} put on hold`);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const release = useMutation({
    mutationFn: (r: EarningRow) => stallNetworkApi.releaseEarning(r.id, r.updatedAt),
    onSuccess: (r) => refresh(`${r.code} back to pending approval`),
    onError: (err) => toast(errorText(err), "error"),
  });
  const exportCsv = useMutation({
    mutationFn: () => stallNetworkApi.exportEarnings({ period: shown, tab, q: deferredQ, areaId, sort: sort.by, dir: sort.dir }),
    onSuccess: (r) => {
      if (!r.rows.length) return toast("Nothing to export for this view", "info");
      save(`stall-earnings-${r.period}${tab === "all" ? "" : `-${tab}`}.csv`, earningsCsv(r.rows), "text/csv;charset=utf-8");
      toast(`Exported ${r.rows.length} earning(s)`, "success");
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const gross = adjusting ? adjusting.fixedSalary + adjusting.incentiveTotal : 0;
  const adjustError = !adjusting
    ? undefined
    : !/^\d+$/.test(adjust.deduction)
      ? "Enter whole rupees"
      : Number(adjust.deduction) > gross
        ? `Can't exceed ${inr(gross)}`
        : Number(adjust.deduction) === adjusting.deduction
          ? "Same as the current deduction"
          : undefined;
  const payError =
    pay.paidOn > todayIst() ? "Payment date can't be in the future" : paying && pay.paidOn < `${paying.period}-01` ? "Before the month started" : undefined;
  const refError = pay.method !== "cash" && pay.reference.trim().length < 4 ? "Enter the UTR / transaction reference" : undefined;
  const k = list.data?.kpis;
  const filtered = !!(q || areaId || tab !== "all");

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Employee earnings</div>
          <div className={base.sub}>
            Fixed salary (pro-rated for days worked) plus incentives from active rules. Calculate the month, review, approve, then mark paid. Approving locks that row so a later recalculation does not change it.
          </div>
        </div>
        <div className={base.rowActions}>
          <Select value={shown} onChange={reset(setPeriod)}>
            {(list.data?.periods ?? (shown ? [shown] : [])).map((p) => (
              <option key={p} value={p}>
                {monthLabel(p)}
              </option>
            ))}
          </Select>
          {can("stall-earnings", "export") ? (
            <Button variant="secondary" onClick={() => exportCsv.mutate()} isLoading={exportCsv.isPending} disabled={!shown}>
              Export CSV
            </Button>
          ) : null}
          {can("stall-earnings", "edit") ? (
            <Button variant="primary" onClick={() => setCalculating(true)} disabled={!shown}>
              {list.data?.tabCounts.all ? "Recalculate" : "Calculate"} {shown ? monthLabel(shown) : ""}
            </Button>
          ) : null}
        </div>
      </div>

      <KpiStrip
        moduleId="stall-earnings"
        kpis={[
          { label: `${shown ? monthLabel(shown) : "Month"} payable`, value: k ? inr(k.payable) : "—" },
          { label: "Fixed salary", value: k ? inr(k.fixedSalary) : "—" },
          { label: "Incentives", value: k ? inr(k.incentives) : "—" },
          { label: "Employees", value: String(k?.employees ?? "—") },
          { label: "On hold", value: String(k?.onHold ?? "—") },
          { label: "Pending payout", value: k ? inr(k.pendingPayout) : "—" },
          { label: "Paid out", value: k ? inr(k.paidOut) : "—" },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={reset(setTab)} counts={list.data?.tabCounts} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Search employee, code or stall" aria-label="Search" />
        </div>
        <Select value={areaId} onChange={reset(setAreaId)}>
          <option value="">All areas</option>
          {(areas.data ?? []).map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.code})
            </option>
          ))}
        </Select>
        {filtered ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setQ("");
              setAreaId("");
              setTab("all");
              setPage(1);
            }}
          >
            Clear filters
          </Button>
        ) : null}
      </div>
      {list.data?.periodOpen && list.data.tabCounts.all ? (
        <div className={styles.hint}>{monthLabel(shown)} is still running — figures are month-to-date. Approving a row locks it at the current total.</div>
      ) : null}

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              {COLUMNS.map(([key, label]) => (
                <th key={label} aria-sort={key && sort.by === key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                  {key ? (
                    <button
                      type="button"
                      className={styles.sortBtn}
                      onClick={() => {
                        setSort((s) => ({ by: key, dir: s.by === key && s.dir === "asc" ? "desc" : "asc" }));
                        setPage(1);
                      }}
                    >
                      {label}
                      {sort.by === key ? (sort.dir === "asc" ? " ▲" : " ▼") : ""}
                    </button>
                  ) : (
                    label
                  )}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>Loading earnings…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load earnings")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !list.data?.rows.length ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {filtered ? "No earnings match this view." : `No earnings calculated for ${monthLabel(shown)} yet.`}
                  </div>
                </td>
              </tr>
            ) : (
              list.data.rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div>{r.code}</div>
                    <div className={base.muted}>{monthLabel(r.period)}</div>
                  </td>
                  <td>
                    <div>{r.employee.name}</div>
                    <div className={base.muted}>{r.employee.code}</div>
                  </td>
                  <td>
                    <div>{r.areaName || "—"}</div>
                    <div className={base.muted}>{r.stallCode || "No stall"}</div>
                  </td>
                  <td className={styles.num}>
                    <div>{inr(r.fixedSalary)}</div>
                    {r.workedDays < r.periodDays ? <div className={base.muted}>{r.workedDays}/{r.periodDays} days</div> : null}
                  </td>
                  <td className={styles.num}>{inr(r.incentiveTotal)}</td>
                  <td className={styles.num}>{r.deduction ? `− ${inr(r.deduction)}` : "—"}</td>
                  <td className={styles.num}>
                    <b>{inr(r.total)}</b>
                  </td>
                  <td>
                    <Badge label={EARNING_STATUS[r.status].label} tone={EARNING_STATUS[r.status].tone} />
                    {r.status === "paid" && r.paidOn ? <div className={base.muted}>on {r.paidOn}</div> : null}
                    {r.status === "on_hold" ? <div className={base.muted}>{r.holdReason}</div> : null}
                  </td>
                  <td>
                    <div className={base.rowActions}>
                      <Button size="sm" variant="ghost" onClick={() => setBreakdown(r)}>
                        View breakdown
                      </Button>
                      {r.status === "pending" && can("stall-earnings", "approve") ? (
                        <Button size="sm" variant="primary" onClick={() => setApproving(r)}>
                          Approve payout
                        </Button>
                      ) : null}
                      {r.status === "approved" && can("stall-earnings", "edit") ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            setPay({ paidOn: todayIst(), method: "bank_transfer", reference: "" });
                            setPaying(r);
                          }}
                        >
                          Mark as paid
                        </Button>
                      ) : null}
                      {r.status === "pending" && can("stall-earnings", "edit") ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setAdjust({ deduction: String(r.deduction), note: "" });
                            setAdjusting(r);
                          }}
                        >
                          Adjust
                        </Button>
                      ) : null}
                      {(r.status === "pending" || r.status === "approved") && can("stall-earnings", "edit") ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setHoldReason("");
                            setHolding(r);
                          }}
                        >
                          Hold
                        </Button>
                      ) : null}
                      {r.status === "on_hold" && can("stall-earnings", "edit") ? (
                        <Button size="sm" variant="secondary" onClick={() => release.mutate(r)} isLoading={release.isPending && release.variables?.id === r.id}>
                          Release hold
                        </Button>
                      ) : null}
                      <Button size="sm" variant="ghost" onClick={() => save(`payslip-${r.employee.code}-${r.period}.html`, payslipHtml(r), "text/html;charset=utf-8")}>
                        Payslip
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className={styles.toolbar}>
        <Pager page={page} limit={limit} total={list.data?.total ?? 0} onPage={setPage} />
        <Select value={String(limit)} onChange={(v) => reset(setLimit)(Number(v))}>
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </Select>
      </div>

      <ConfirmDialog
        open={calculating}
        onOpenChange={(o) => !o && setCalculating(false)}
        title={`Calculate ${shown ? monthLabel(shown) : ""} earnings?`}
        description="Builds each employee's payable from fixed salary (pro-rated by joining date) and every active or expired incentive rule for the month. Pending rows are recalculated (deductions kept); approved, held and paid rows are not touched."
        confirmLabel="Calculate"
        isLoading={calculate.isPending}
        onConfirm={() => calculate.mutate()}
      />

      <ConfirmDialog
        open={approving !== null}
        onOpenChange={(o) => !o && !approve.isPending && setApproving(null)}
        title={`Approve payout for ${approving?.employee.name ?? ""}?`}
        description={
          approving
            ? `${approving.code} · ${monthLabel(approving.period)}: ${inr(approving.fixedSalary)} fixed + ${inr(approving.incentiveTotal)} incentive${approving.deduction ? ` − ${inr(approving.deduction)} deduction` : ""} = ${inr(approving.total)}. ${list.data?.periodOpen ? "This month is still open, so this locks the month-to-date total. " : ""}${approving.calculatedBy ? `${approving.calculatedBy} (who calculated it) will be notified.` : ""}`
            : undefined
        }
        confirmLabel="Approve payout"
        isLoading={approve.isPending}
        onConfirm={() => approve.mutate()}
      />

      <ConfirmDialog
        open={paying !== null}
        onOpenChange={(o) => !o && !markPaid.isPending && setPaying(null)}
        title={`Mark ${paying?.code ?? ""} as paid?`}
        description={paying ? `${inr(paying.total)} to ${paying.employee.name} for ${monthLabel(paying.period)}. The employee gets a payslip email.` : undefined}
        confirmLabel="Mark as paid"
        isLoading={markPaid.isPending}
        confirmDisabled={!!payError || !!refError}
        onConfirm={() => markPaid.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Paid on" error={payError}>
            <Input type="date" max={todayIst()} value={pay.paidOn} onChange={(e) => setPay({ ...pay, paidOn: e.target.value })} />
          </Field>
          <Field label="Method">
            <Select value={pay.method} onChange={(method) => setPay({ ...pay, method: method as PaymentMethod })}>
              {Object.entries(PAYMENT_METHODS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={pay.method === "cash" ? "Reference (optional)" : "UTR / transaction ref"} error={pay.reference ? refError : undefined} hint={!pay.reference ? refError : undefined} full>
            <Input value={pay.reference} onChange={(e) => setPay({ ...pay, reference: e.target.value })} maxLength={60} />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={adjusting !== null}
        onOpenChange={(o) => !o && !saveAdjust.isPending && setAdjusting(null)}
        title={`Adjust ${adjusting?.code ?? ""}`}
        description={adjusting ? `Gross ${inr(gross)}. The deduction is kept if the month is recalculated.` : undefined}
        confirmLabel="Save deduction"
        isLoading={saveAdjust.isPending}
        confirmDisabled={!!adjustError || adjust.note.trim().length < 5}
        onConfirm={() => saveAdjust.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Deduction (₹)" error={adjustError}>
            <Input type="number" min={0} max={gross} value={adjust.deduction} onChange={(e) => setAdjust({ ...adjust, deduction: e.target.value })} />
          </Field>
          <Field label="New total">
            <Input value={adjustError ? "—" : inr(gross - Number(adjust.deduction))} readOnly />
          </Field>
          <Field label="Reason" hint={adjust.note.trim().length < 5 ? "At least 5 characters" : undefined} full>
            <textarea className={base.textarea} value={adjust.note} onChange={(e) => setAdjust({ ...adjust, note: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={holding !== null}
        onOpenChange={(o) => !o && !hold.isPending && setHolding(null)}
        title={`Hold ${holding?.code ?? ""}?`}
        description={holding?.status === "approved" ? "This also withdraws the approval; it must be approved again after release." : "The payout can't be approved or paid while held."}
        confirmLabel="Put on hold"
        tone="danger"
        isLoading={hold.isPending}
        confirmDisabled={holdReason.trim().length < 5}
        onConfirm={() => hold.mutate()}
      >
        <Field label="Reason" hint={holdReason.trim().length < 5 ? "At least 5 characters" : undefined}>
          <textarea className={base.textarea} value={holdReason} onChange={(e) => setHoldReason(e.target.value)} maxLength={300} />
        </Field>
      </ConfirmDialog>

      <Dialog open={breakdown !== null} onOpenChange={(o) => !o && setBreakdown(null)} title={`${breakdown?.code ?? ""} · ${breakdown?.employee.name ?? ""}`} description={breakdown ? monthLabel(breakdown.period) : undefined}>
        {breakdown ? (
          <div className={base.tableWrap}>
            <table className={base.table}>
              <tbody>
                <tr>
                  <td>
                    Fixed salary
                    <div className={base.muted}>
                      {breakdown.workedDays}/{breakdown.periodDays} days of {inr(breakdown.monthlySalary)}
                    </div>
                  </td>
                  <td className={styles.num}>{inr(breakdown.fixedSalary)}</td>
                </tr>
                {breakdown.incentives.map((l) => (
                  <tr key={l.ruleId}>
                    <td>
                      {l.ruleName} ({l.ruleCode})
                      <div className={base.muted}>
                        {l.units} {RULE_METRICS[l.metric as RuleMetric]?.label.toLowerCase() ?? l.metric}
                      </div>
                    </td>
                    <td className={styles.num}>{inr(l.amount)}</td>
                  </tr>
                ))}
                {!breakdown.incentives.length ? (
                  <tr>
                    <td className={base.muted}>No incentive earned this month</td>
                    <td className={styles.num}>{inr(0)}</td>
                  </tr>
                ) : null}
                {breakdown.deduction ? (
                  <tr>
                    <td>
                      Deduction<div className={base.muted}>{breakdown.deductionNote}</div>
                    </td>
                    <td className={styles.num}>− {inr(breakdown.deduction)}</td>
                  </tr>
                ) : null}
                <tr>
                  <td>
                    <b>Total payable</b>
                  </td>
                  <td className={styles.num}>
                    <b>{inr(breakdown.total)}</b>
                  </td>
                </tr>
              </tbody>
            </table>
            <div className={base.muted}>
              Calculated by {breakdown.calculatedBy || "—"} on {new Date(breakdown.calculatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
              {breakdown.approvedBy ? ` · Approved by ${breakdown.approvedBy}` : ""}
              {breakdown.status === "paid" ? ` · Paid ${breakdown.paidOn} via ${PAYMENT_METHODS[breakdown.paymentMethod as PaymentMethod] ?? breakdown.paymentMethod}${breakdown.paymentRef ? ` (${breakdown.paymentRef})` : ""} by ${breakdown.paidBy}` : ""}
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
