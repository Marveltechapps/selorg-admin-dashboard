import { useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import {
  useOperationalMetrics,
  usePeakHours,
} from "@/modules/analytics/hooks/useAnalytics";
import type { AnalyticsRange } from "@/services/analytics";
import styles from "./EmployeeReportPage.module.css";

const RANGES: AnalyticsRange[] = ["24h", "7d", "30d", "90d"];

function heatColor(value: number, max: number): string {
  if (max === 0) return "var(--soft)";
  const ratio = value / max;
  if (ratio >= 0.8) return "rgba(var(--brand-rgb, 59,130,246), 0.85)";
  if (ratio >= 0.6) return "rgba(var(--brand-rgb, 59,130,246), 0.6)";
  if (ratio >= 0.4) return "rgba(var(--brand-rgb, 59,130,246), 0.4)";
  if (ratio >= 0.2) return "rgba(var(--brand-rgb, 59,130,246), 0.2)";
  return "var(--soft)";
}

export function EmployeeReportPage() {
  const [range, setRange] = useState<AnalyticsRange>("30d");

  const ops = useOperationalMetrics(range);
  const peakHours = usePeakHours("7d");

  const kpis = ops.data
    ? [
        {
          label: "Total Orders Delivered",
          value: "—",
        },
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
          label: "On-time Rate",
          value: `${ops.data.onTimeDeliveryRate.toFixed(1)}%`,
          color: ops.data.onTimeDeliveryRate >= 85 ? "var(--green)" : "var(--amber)",
        },
      ]
    : [];

  const maxOrders = peakHours.data
    ? Math.max(...peakHours.data.map((h) => h.orders), 1)
    : 1;

  // Split 24 hours into groups of 6 for heatmap rows
  const heatRows = peakHours.data
    ? [
        peakHours.data.slice(0, 6),
        peakHours.data.slice(6, 12),
        peakHours.data.slice(12, 18),
        peakHours.data.slice(18, 24),
      ]
    : [];

  const rowLabels = ["00–05", "06–11", "12–17", "18–23"];

  return (
    <div className={styles.wrap}>
      {/* Range selector */}
      <Card>
        <div className={styles.section}>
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
        </div>
      </Card>

      {/* KPI Strip */}
      {ops.isLoading ? (
        <CardSkeleton />
      ) : ops.isError ? (
        <ErrorState message="Failed to load metrics" onRetry={() => ops.refetch()} />
      ) : (
        <KpiStrip kpis={kpis} moduleId="rpt-people" />
      )}

      {/* Rider Performance Stub */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Rider Performance</div>
          <div className={styles.stubNote}>
            Rider data will appear as riders complete deliveries.
          </div>
        </div>
      </Card>

      {/* Operational Metrics Table */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Operational Metrics</div>
          {ops.isLoading ? (
            <CardSkeleton />
          ) : ops.isError ? (
            <ErrorState message="Failed to load operational metrics" onRetry={() => ops.refetch()} />
          ) : (
            <>
              <div className={styles.metricsGrid}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Order Fulfillment Rate</div>
                  <div className={styles.metricValue}>{ops.data?.orderFulfillmentRate.toFixed(1)}%</div>
                </div>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Cancellation Rate</div>
                  <div className={styles.metricValue}>{ops.data?.cancellationRate.toFixed(1)}%</div>
                </div>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Avg Delivery Time</div>
                  <div className={styles.metricValue}>{ops.data?.averageDeliveryTime.toFixed(0)} min</div>
                </div>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>On-time Delivery Rate</div>
                  <div className={styles.metricValue}>{ops.data?.onTimeDeliveryRate.toFixed(1)}%</div>
                </div>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Peak Hour Heatmap */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Peak Hour Heatmap (7d)</div>
          {peakHours.isLoading ? (
            <CardSkeleton />
          ) : peakHours.isError ? (
            <ErrorState message="Failed to load peak hours" onRetry={() => peakHours.refetch()} />
          ) : !peakHours.data || peakHours.data.length === 0 ? (
            <div className={styles.stubNote}>No peak hour data yet.</div>
          ) : (
            <table className={styles.heatTable}>
              <thead>
                <tr>
                  <th className={styles.heatTh}>Hours</th>
                  {[...Array(6)].map((_, i) => (
                    <th key={i} className={styles.heatTh}>
                      +{i}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatRows.map((rowData, ri) => (
                  <tr key={ri}>
                    <td className={styles.heatTd} style={{ fontSize: 10, color: "var(--mu)", fontWeight: 700 }}>
                      {rowLabels[ri]}
                    </td>
                    {rowData.map((cell) => (
                      <td key={cell.hour} className={styles.heatTd} title={`${cell.hour}: ${cell.orders} orders`}>
                        <span
                          className={styles.heatCell}
                          style={{ background: heatColor(cell.orders, maxOrders) }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
