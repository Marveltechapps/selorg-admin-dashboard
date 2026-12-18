import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useEarnings, useApproveEarning, useRejectEarning, useRecordWithdrawalTransfer } from "@/modules/workforce/hooks/useEarnings";
import { useEarningRules } from "@/modules/earningRules/hooks/useEarningRules";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat } from "@/types/common";
import type { WorkforceEarning, WorkerKind } from "@/types/workforce";
import type { ModuleId } from "@/constants/nav";
import { MonthlyPayrollPanel } from "@/modules/workforce/components/MonthlyPayrollPanel";
import { RiderTipsPayoutPanel } from "./RiderTipsPayoutPanel";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./EarningsWorkspacePage.module.css";

const MODULE_BY_KIND: Record<WorkerKind, ModuleId> = { rider: "rider-earn", picker: "picker-earn" };
/** Monthly payroll (salary, OT, approval and credit) is computed by the backend payroll engine. */
const PAYROLL_TAB = "Monthly payroll";
const PICKER_TABS = [PAYROLL_TAB, "Payout run", "Pending approval", "Paid"];

function metricValue(earning: WorkforceEarning, label: string): string {
  return earning.metrics.find((m) => m.label === label)?.value ?? "";
}

function parseAmount(s: string): number {
  return parseFloat(s.replace(/[₹,]/g, "")) || 0;
}

function formatINR(n: number): string {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function computeKpis(earnings: WorkforceEarning[], kind: WorkerKind): KpiStat[] {
  const weekRows = earnings.filter((e) => e.tab === "This week");
  const payoutRows = earnings.filter((e) => e.tab === "Payout run");
  const pendingRows = earnings.filter((e) => e.tab === "Pending approval");
  const onHold = earnings.filter((e) => e.tab === "On hold").length;

  if (kind === "picker") {
    const monthRows = earnings.filter((e) => e.tab === "This month");
    const payroll = monthRows.reduce((sum, e) => sum + parseAmount(e.net), 0);
    const otPay = monthRows.reduce((sum, e) => sum + parseAmount(metricValue(e, "OT pay")), 0);
    const salary = monthRows[0] ? parseAmount(metricValue(monthRows[0], "Salary")) : 0;
    const pending = pendingRows.length;
    return [
      { label: "Monthly payroll", value: formatINR(payroll) },
      { label: "Fixed salary", value: formatINR(salary) },
      { label: "OT this month", value: formatINR(otPay) },
      { label: "Pickers", value: String(monthRows.length) },
      { label: "Pending approval", value: String(pending), color: pending ? "var(--amber-tx)" : undefined },
      { label: "In payout run", value: String(payoutRows.length) },
    ];
  }
  const totalNet = weekRows.reduce((sum, e) => sum + parseAmount(e.net), 0);
  return [
    { label: "This week's payout", value: formatINR(totalNet) },
    { label: "Riders in run", value: String(weekRows.length) },
    { label: "On hold", value: String(onHold), color: onHold ? "var(--red-tx)" : undefined },
  ];
}

export function EarningsWorkspacePage({ kind }: { kind: WorkerKind }) {
  const moduleId = MODULE_BY_KIND[kind];
  const config = WORKFORCE_CONFIGS[moduleId];
  const { data: earnings, isLoading, isError, refetch, dataUpdatedAt } = useEarnings(kind);
  const connected = useOpsConnection();
  const { data: rules } = useEarningRules();
  const approve = useApproveEarning(kind);
  const reject = useRejectEarning(kind);
  const recordTransfer = useRecordWithdrawalTransfer(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const navigate = useNavigate();
  const tabs = kind === "picker" ? PICKER_TABS : [PAYROLL_TAB, ...(config?.tabs ?? ["This week"])];
  const [tab, setTab] = useState(tabs[0]);
  const [approvingId, setApprovingId] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => (earnings ?? []).filter((e) => e.tab === tab), [earnings, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !earnings) return <ErrorState message="Couldn't load earnings." onRetry={() => refetch()} />;

  const canApprove = can(moduleId, "approve");
  const liveKpis = computeKpis(earnings, kind);
  const salaryRule = rules?.find((r) => r.appliesTo === "Picker" && r.component === "Fixed salary" && r.status.label === "Active");
  const otRule = rules?.find((r) => r.appliesTo === "Picker" && r.component === "Overtime" && r.status.label === "Active");

  function finish(ok: string, fail: string) {
    return {
      onSuccess: () => {
        pushToast(ok, "success");
        setApprovingId(undefined);
      },
      onError: (err: unknown) => {
        pushToast(err instanceof Error ? err.message : fail, "error");
        setApprovingId(undefined);
      },
    };
  }

  function handleApprove(id: string) {
    setApprovingId(id);
    approve.mutate(id, finish("Withdrawal approved. It is not paid until a bank reference is recorded.", "Couldn't approve this withdrawal"));
  }

  function handleReject(id: string) {
    const reason = window.prompt("Reason for rejecting this withdrawal") || "";
    if (reason.trim().length < 3) {
      pushToast("A rejection reason is required", "error");
      return;
    }
    setApprovingId(id);
    reject.mutate({ id, reason: reason.trim() }, finish("Withdrawal rejected and the balance was returned", "Couldn't reject this withdrawal"));
  }

  function handleRecordTransfer(id: string) {
    const reference = (window.prompt("Bank or provider reference for this transfer") || "").trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{3,80}$/.test(reference)) {
      pushToast("Enter the bank reference before marking this paid", "error");
      return;
    }
    setApprovingId(id);
    recordTransfer.mutate({ id, paymentReference: reference }, finish(`Withdrawal marked paid. Reference ${reference}.`, "Couldn't record this transfer"));
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={liveKpis} moduleId={moduleId} />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected
          ? `Updates as soon as attendance, ${kind === "rider" ? "deliveries, " : ""}withdrawals, payroll or earning rules change.`
          : "Socket reconnecting — refreshing on a short timer."}
      />

      {kind === "rider" ? <RiderTipsPayoutPanel /> : null}

      {kind === "picker" ? (
        <Card className={styles.policy}>
          <div className={styles.policyHead}>
            <div className={styles.policyTitle}>Picker pay</div>
            <Button size="sm" onClick={() => navigate("/earn-rules", { state: { tab: "Picker rules" } })}>
              OT rules
            </Button>
          </div>
          <p className={styles.policyBody}>
            Every picker earns the fixed monthly salary through attendance (full days, half days and approved leave over the standard working days). Overtime past the scheduled shift is paid separately using the active OT rule. See Monthly payroll for earned, approved, credited and payable amounts.
          </p>
          <div className={styles.policyRules}>
            <div className={styles.policyRule}>
              <strong>{salaryRule?.amount ?? "Not set"}</strong>
              {salaryRule ? `${salaryRule.name} · ${salaryRule.condition}` : "No active Fixed salary rule — base salary is ₹0"}
            </div>
            <div className={styles.policyRule}>
              <strong>{otRule?.amount ?? "Not set"}</strong>
              {otRule ? `${otRule.name} · ${otRule.condition}` : "No active Overtime rule — overtime is unpaid"}
            </div>
          </div>
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {tabs.map((t) => {
          const count = (earnings ?? []).filter((e) => e.tab === t).length;
          return (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
              {count > 0 && <span className={styles.tabCount}>{count}</span>}
            </button>
          );
        })}
      </div>

      {tab === PAYROLL_TAB ? (
        <MonthlyPayrollPanel kind={kind} />
      ) : filtered.length === 0 ? (
        <EmptyState title={`Nothing in "${tab}"`} />
      ) : (
        <div className={styles.list}>
          {filtered.map((earning) => (
            <Card key={earning.id} className={styles.row}>
              <div className={styles.rowMain}>
                <div className={styles.personName}>{earning.person}</div>
                {earning.personLine ? (
                  <div className={styles.personLine}>{earning.personLine}</div>
                ) : null}
                <div className={styles.refLine}>
                  <span className={styles.ref}>{earning.ref}</span>
                  <Badge label={earning.status.label} tone={earning.status.tone} />
                </div>
              </div>

              <div className={styles.metricsGrid}>
                {earning.metrics.map((m, i) => (
                  <div key={`${m.label}-${i}`} className={styles.metric}>
                    <span className={styles.metricValue}>{m.value}</span>
                    <span className={styles.metricLabel}>{m.label}</span>
                  </div>
                ))}
                <div className={styles.metric} data-emphasis="true">
                  <span className={styles.metricValue}>{earning.net}</span>
                  <span className={styles.metricLabel}>Net</span>
                </div>
              </div>

              {canApprove && (earning.status.label === "PENDING" || earning.status.label === "Pending") ? (
                <div className={styles.actionsRow}>
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={approve.isPending && approvingId === earning.id}
                    onClick={() => handleApprove(earning.id)}
                  >
                    <CheckCircle2 size={13} /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    isLoading={reject.isPending && approvingId === earning.id}
                    onClick={() => handleReject(earning.id)}
                  >
                    Reject
                  </Button>
                </div>
              ) : null}
              {canApprove && (earning.status.label === "APPROVED" || earning.status.label === "Approved") ? (
                <div className={styles.actionsRow}>
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={recordTransfer.isPending && approvingId === earning.id}
                    onClick={() => handleRecordTransfer(earning.id)}
                  >
                    Record transfer
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
