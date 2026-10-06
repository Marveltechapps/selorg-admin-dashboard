import { useState } from "react";
import { useDashboard, type DashboardRange } from "@/modules/dashboard/hooks/useDashboard";
import { useLiveAlerts } from "@/modules/dashboard/hooks/useLiveAlerts";
import { HeroKpis } from "@/modules/dashboard/components/HeroKpis";
import { OrderFlowChart } from "@/modules/dashboard/components/OrderFlowChart";
import { LiveAlerts } from "@/modules/dashboard/components/LiveAlerts";
import { LiveOpsFlow } from "@/modules/dashboard/components/LiveOpsFlow";
import { StoreOpsTable } from "@/modules/dashboard/components/StoreOpsTable";
import { RecentOrdersTable } from "@/modules/dashboard/components/RecentOrdersTable";
import { SupplyDeliveryPanels } from "@/modules/dashboard/components/SupplyDeliveryPanels";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import styles from "./DashboardPage.module.css";

const RANGES: { label: string; value: DashboardRange }[] = [
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
  { label: "90 days", value: "90d" },
];

export function DashboardPage() {
  const [range, setRange] = useState<DashboardRange>("30d");
  const { data, isLoading, isError, refetch } = useDashboard(range);
  const alerts = useLiveAlerts();

  if (isLoading) {
    return (
      <div className={styles.skeletonGrid}>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (isError || !data) {
    return <ErrorState message="Couldn't load the operations dashboard." onRetry={() => refetch()} />;
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.rangeBar}>
        {RANGES.map((r) => (
          <button
            key={r.value}
            type="button"
            className={styles.rangeChip}
            data-active={r.value === range}
            onClick={() => setRange(r.value)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <HeroKpis kpis={data.heroKpis ?? []} />

      <KpiStrip kpis={data.opsKpis ?? []} moduleId="dashboard" />

      <LiveOpsFlow />

      <div className={styles.row}>
        <OrderFlowChart hourly={data.hourly ?? []} range={range} />
        <LiveAlerts alerts={alerts.data ?? data.alerts ?? []} live={alerts.live} />
      </div>

      <RecentOrdersTable />

      <div className={styles.row}>
        <StoreOpsTable rows={data.storeRows ?? []} />
        <SupplyDeliveryPanels supply={data.supply ?? []} delivery={data.delivery ?? []} />
      </div>
    </div>
  );
}
