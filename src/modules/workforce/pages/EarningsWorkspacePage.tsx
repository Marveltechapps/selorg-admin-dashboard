import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useEarnings, useApproveEarning } from "@/modules/workforce/hooks/useEarnings";
import { useEarningRules } from "@/modules/earningRules/hooks/useEarningRules";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat } from "@/types/common";
import type { WorkforceEarning, WorkerKind } from "@/types/workforce";
import type { ModuleId } from "@/constants/nav";
import styles from "./EarningsWorkspacePage.module.css";

const MODULE_BY_KIND: Record<WorkerKind, ModuleId> = { rider: "rider-earn", picker: "picker-earn" };
const PICKER_TABS = ["This month", "Payout run", "Pending approval", "Paid"];
const PICKER_FLOW = [
  { label: "Fixed salary", actor: "Payroll" },
  { label: "OT recorded", actor: "Attendance" },
  { label: "OT priced", actor: "OT rules" },
  { label: "Net = salary + OT", actor: "Finance" },
  { label: "Paid", actor: "Payroll" },
];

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
  const { data: earnings, isLoading, isError, refetch } = useEarnings(kind);
  const { data: rules } = useEarningRules();
  const approve = useApproveEarning(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const navigate = useNavigate();
  const tabs = kind === "picker" ? PICKER_TABS : (config?.tabs ?? ["This week"]);
  const [tab, setTab] = useState(tabs[0]);
  const [approvingId, setApprovingId] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => (earnings ?? []).filter((e) => e.tab === tab), [earnings, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !earnings) return <ErrorState message="Couldn't load earnings." onRetry={() => refetch()} />;

  const canApprove = can(moduleId, "approve");
  const liveKpis = computeKpis(earnings, kind);
  const salaryRule = rules?.find((r) => r.appliesTo === "Picker" && r.component === "Fixed salary" && r.status.label === "Active");
  const otRule = rules?.find((r) => r.appliesTo === "Picker" && r.component === "Overtime" && r.status.label === "Active");
  const flow = kind === "picker" ? PICKER_FLOW : config?.flow ?? [];
  const flowAt = kind === "picker" ? 2 : config?.flowAt ?? 0;

  function handleApprove(id: string) {
    setApprovingId(id);
    approve.mutate(id, {
      onSuccess: () => {
        pushToast("Earning approved", "success");
        setApprovingId(undefined);
      },
      onError: () => setApprovingId(undefined),
    });
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={liveKpis} moduleId={moduleId} />

      {flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={flow} activeIndex={flowAt} />
        </Card>
      ) : null}

      {kind === "picker" ? (
        <Card className={styles.policy}>
          <div className={styles.policyHead}>
            <div className={styles.policyTitle}>Picker pay</div>
            <Button size="sm" onClick={() => navigate("/earn-rules", { state: { tab: "Picker rules" } })}>
              OT rules
            </Button>
          </div>
          <p className={styles.policyBody}>
            Every picker is paid a fixed monthly salary. Overtime hours past the scheduled shift are added on top, using the active OT rule.
          </p>
          <div className={styles.policyRules}>
            <div className={styles.policyRule}>
              <strong>{salaryRule?.amount ?? "₹13,000"}</strong>
              {salaryRule?.name ?? "Fixed monthly salary"} · {salaryRule?.condition ?? "Every calendar month"}
            </div>
            <div className={styles.policyRule}>
              <strong>{otRule?.amount ?? "1.5x"}</strong>
              {otRule?.name ?? "Overtime"} · {otRule?.condition ?? "Minutes worked beyond the scheduled shift"}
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

      {filtered.length === 0 ? (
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
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
