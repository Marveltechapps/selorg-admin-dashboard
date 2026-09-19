import { useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import {
  useRealtimeMetrics,
  useFinancialSummary,
  useRevenueBreakdown,
} from "@/modules/analytics/hooks/useAnalytics";
import type { AnalyticsRange } from "@/services/analytics";
import styles from "./OverallReportPage.module.css";

const RANGES: AnalyticsRange[] = ["24h", "7d", "30d", "90d"];

function fmtCurrency(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

export function OverallReportPage() {
  const [range, setRange] = useState<AnalyticsRange>("30d");

  const realtime = useRealtimeMetrics(range);
  const financial = useFinancialSummary(range);
  const revenue = useRevenueBreakdown(range);

  const API_BASE = (import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333") as string;

  function handleExport() {
    window.open(`${API_BASE}/api/v1/admin/analytics/export?format=csv&range=${range}&report=financial-summary`);
  }

  const kpis = realtime.data
    ? [
        { label: "Total Revenue", value: fmtCurrency(realtime.data.totalRevenue) },
        { label: "Total Orders", value: realtime.data.totalOrders.toLocaleString() },
        { label: "Avg Order Value", value: fmtCurrency(realtime.data.averageOrderValue) },
        {
          label: "Revenue Growth",
          value: `${realtime.data.revenueGrowth >= 0 ? "+" : ""}${realtime.data.revenueGrowth.toFixed(1)}%`,
          color: realtime.data.revenueGrowth >= 0 ? "var(--green)" : "var(--red)",
        },
        {
          label: "Orders Growth",
          value: `${realtime.data.ordersGrowth >= 0 ? "+" : ""}${realtime.data.ordersGrowth.toFixed(1)}%`,
          color: realtime.data.ordersGrowth >= 0 ? "var(--green)" : "var(--red)",
        },
      ]
    : [];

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
            <Button size="sm" variant="secondary" className={styles.exportBtn} onClick={handleExport}>
              Export CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* KPI Strip */}
      {realtime.isLoading ? (
        <CardSkeleton />
      ) : realtime.isError ? (
        <ErrorState message="Failed to load metrics" onRetry={() => realtime.refetch()} />
      ) : (
        <KpiStrip kpis={kpis} moduleId="rpt-overall" />
      )}

      {/* Financial Summary */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Financial Summary</div>
          {financial.isLoading ? (
            <CardSkeleton />
          ) : financial.isError ? (
            <ErrorState message="Failed to load financial summary" onRetry={() => financial.refetch()} />
          ) : !financial.data ? (
            <EmptyState title="No financial data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Metric</th>
                  <th className={styles.th}>Value</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={styles.td}>Total Revenue</td>
                  <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(financial.data.totalRevenue)}</td>
                </tr>
                <tr>
                  <td className={styles.td}>Total Orders</td>
                  <td className={`${styles.td} ${styles.num}`}>{financial.data.totalOrders.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className={styles.td}>Avg Order Value</td>
                  <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(financial.data.averageOrderValue)}</td>
                </tr>
                <tr>
                  <td className={styles.td}>Total Discount</td>
                  <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(financial.data.totalDiscount)}</td>
                </tr>
                <tr>
                  <td className={styles.td}>Delivery Fees</td>
                  <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(financial.data.totalDeliveryFee)}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Revenue Breakdown */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Revenue Breakdown</div>
          {revenue.isLoading ? (
            <CardSkeleton />
          ) : revenue.isError ? (
            <ErrorState message="Failed to load revenue breakdown" onRetry={() => revenue.refetch()} />
          ) : !revenue.data || revenue.data.length === 0 ? (
            <EmptyState title="No revenue data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Category</th>
                  <th className={styles.th}>Value</th>
                  <th className={styles.th}>%</th>
                  <th className={styles.th} style={{ width: "160px" }}></th>
                </tr>
              </thead>
              <tbody>
                {revenue.data.map((row) => (
                  <tr key={row.category}>
                    <td className={styles.td}>{row.category}</td>
                    <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.value)}</td>
                    <td className={`${styles.td} ${styles.num}`}>{row.percentage.toFixed(1)}%</td>
                    <td className={styles.td}>
                      <div className={styles.barCell}>
                        <div className={styles.barTrack}>
                          <div
                            className={styles.bar}
                            style={{
                              width: `${Math.min(row.percentage, 100)}%`,
                              background: row.color || "var(--brand)",
                            }}
                          />
                        </div>
                      </div>
                    </td>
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
