import { useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { ReportExportButton } from "@/modules/analytics/components/ReportExportButton";
import { ReportLiveBar } from "@/modules/analytics/components/ReportLiveBar";
import {
  useOperationalMetrics,
  usePeakHours,
  useRegional,
} from "@/modules/analytics/hooks/useAnalytics";
import type { AnalyticsRange } from "@/services/analytics";
import styles from "./OperationsReportPage.module.css";

const RANGES: AnalyticsRange[] = ["24h", "7d", "30d", "90d"];

function fmtCurrency(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

export function OperationsReportPage() {
  const [range, setRange] = useState<AnalyticsRange>("30d");

  const ops = useOperationalMetrics(range);
  const peakHours = usePeakHours("7d");
  const regional = useRegional(range);

  const kpis = ops.data
    ? [
        {
          label: "Fulfillment Rate",
          value: `${ops.data.orderFulfillmentRate.toFixed(1)}%`,
          color: ops.data.orderFulfillmentRate >= 90 ? "var(--green)" : "var(--amber)",
        },
        {
          label: "Cancellation Rate",
          value: `${ops.data.cancellationRate.toFixed(1)}%`,
          color: ops.data.cancellationRate <= 5 ? "var(--green)" : "var(--red)",
        },
        {
          label: "Avg Delivery Time",
          value: ops.data.averageDeliveryTime > 0 ? `${ops.data.averageDeliveryTime.toFixed(0)} min` : "—",
        },
        {
          label: "On-time Rate",
          value: `${ops.data.onTimeDeliveryRate.toFixed(1)}%`,
          color: ops.data.onTimeDeliveryRate >= 85 ? "var(--green)" : "var(--amber)",
        },
      ]
    : [];

  const maxOrders = peakHours.data
    ? Math.max(...peakHours.data.map((h) => h.orders), 1)
    : 1;

  return (
    <div className={styles.wrap}>
      {/* Range selector */}
      <Card>
        <div className={styles.section}>
          <div className={styles.topRow}>
            <div className={styles.rangeBar}>
              {RANGES.map((r) => (
                <button
                  key={r}
                  className={styles.rangeBtn}
                  data-active={range === r ? "true" : "false"}
                  onClick={() => setRange(r)}
                >
                  {r}
                </button>
              ))}
            </div>
            <ReportExportButton range={range} report="operations" />
          </div>
        </div>
      </Card>

      <ReportLiveBar
        updatedAt={[ops.dataUpdatedAt, peakHours.dataUpdatedAt, regional.dataUpdatedAt]}
        hint="Fulfilment, cancellations and delivery times recalculate as orders move"
      />

      {/* KPI Strip */}
      {ops.isLoading ? (
        <CardSkeleton />
      ) : ops.isError ? (
        <ErrorState message="Failed to load operational metrics" onRetry={() => ops.refetch()} />
      ) : (
        <KpiStrip kpis={kpis} moduleId="rpt-ops" />
      )}

      {/* Peak Hours */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Peak Hours (7d)</div>
          {peakHours.isLoading ? (
            <CardSkeleton />
          ) : peakHours.isError ? (
            <ErrorState message="Failed to load peak hours" onRetry={() => peakHours.refetch()} />
          ) : !peakHours.data || peakHours.data.length === 0 ? (
            <EmptyState title="No peak hour data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Hour</th>
                  <th className={styles.th}>Orders</th>
                  <th className={styles.th} style={{ width: "160px" }}></th>
                  <th className={styles.th}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {peakHours.data.map((row) => (
                  <tr key={row.hour}>
                    <td className={styles.td}>{row.hour}</td>
                    <td className={`${styles.td} ${styles.num}`}>{row.orders.toLocaleString()}</td>
                    <td className={styles.td}>
                      <div className={styles.barCell}>
                        <div className={styles.barTrack}>
                          <div
                            className={styles.bar}
                            style={{ width: `${(row.orders / maxOrders) * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Regional Performance */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Regional Performance</div>
          {regional.isLoading ? (
            <CardSkeleton />
          ) : regional.isError ? (
            <ErrorState message="Failed to load regional data" onRetry={() => regional.refetch()} />
          ) : !regional.data || regional.data.length === 0 ? (
            <EmptyState title="No regional data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Region</th>
                  <th className={styles.th}>Orders</th>
                  <th className={styles.th}>Revenue</th>
                  <th className={styles.th}>Active Users</th>
                </tr>
              </thead>
              <tbody>
                {[...regional.data]
                  .sort((a, b) => b.revenue - a.revenue)
                  .map((row) => (
                    <tr key={row.region}>
                      <td className={styles.td}>{row.region}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.orders.toLocaleString()}</td>
                      <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.revenue)}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.activeUsers.toLocaleString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Operational Metrics Summary */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Operational Metrics Summary</div>
          {ops.isLoading ? (
            <CardSkeleton />
          ) : ops.isError ? (
            <ErrorState message="Failed to load operational metrics" onRetry={() => ops.refetch()} />
          ) : !ops.data ? (
            <EmptyState title="No operational data" />
          ) : (
            <div className={styles.metricsGrid}>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Order Fulfillment Rate</div>
                <div className={styles.metricValue}>{ops.data.orderFulfillmentRate.toFixed(1)}%</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Cancellation Rate</div>
                <div className={styles.metricValue}>{ops.data.cancellationRate.toFixed(1)}%</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Avg Delivery Time</div>
                <div className={styles.metricValue}>{ops.data.averageDeliveryTime.toFixed(0)} min</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>On-time Delivery Rate</div>
                <div className={styles.metricValue}>{ops.data.onTimeDeliveryRate.toFixed(1)}%</div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
