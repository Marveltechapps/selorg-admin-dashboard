import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useEarnings, useApproveEarning } from "@/modules/workforce/hooks/useEarnings";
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
const PERSON_LABEL: Record<WorkerKind, string> = { rider: "Rider", picker: "Picker" };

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
    const totalNet = weekRows.reduce((sum, e) => sum + parseAmount(e.net), 0);
    const pickersInRun = payoutRows.length;
    const pending = pendingRows.length;
    return [
      { label: "Total earnings", value: formatINR(totalNet) },
      { label: "Pickers active", value: String(weekRows.length) },
      { label: "Pickers in run", value: String(pickersInRun) },
      { label: "Pending approval", value: String(pending), color: pending ? "var(--amber-tx)" : undefined },
      { label: "On hold", value: String(onHold), color: onHold ? "var(--red-tx)" : undefined },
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
  const approve = useApproveEarning(kind);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const tabs = config?.tabs ?? ["This week"];
  const [tab, setTab] = useState(tabs[0]);
  const [approvingId, setApprovingId] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => (earnings ?? []).filter((e) => e.tab === tab), [earnings, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !earnings) return <ErrorState message="Couldn't load earnings." onRetry={() => refetch()} />;

  const canApprove = can(moduleId, "approve");
  const liveKpis = computeKpis(earnings, kind);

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

      {config && config.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={config.flow} activeIndex={config.flowAt} />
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
