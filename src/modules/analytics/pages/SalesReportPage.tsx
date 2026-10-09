import { useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { ReportExportButton } from "@/modules/analytics/components/ReportExportButton";
import { ReportLiveBar } from "@/modules/analytics/components/ReportLiveBar";
import {
  useRealtimeMetrics,
  useProducts,
  useCategories,
  useGrowthTrends,
} from "@/modules/analytics/hooks/useAnalytics";
import type { AnalyticsRange } from "@/services/analytics";
import styles from "./SalesReportPage.module.css";

const RANGES: AnalyticsRange[] = ["24h", "7d", "30d", "90d"];

function fmtCurrency(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

function fmtGrowth(n: number) {
  const sign = n >= 0 ? "+" : "";
  return `${sign}${n.toFixed(1)}%`;
}

export function SalesReportPage() {
  const [range, setRange] = useState<AnalyticsRange>("30d");

  const realtime = useRealtimeMetrics(range);
  const products = useProducts(range);
  const categories = useCategories(range);
  const growth = useGrowthTrends(range);

  const topCategory =
    [...(categories.data ?? [])].sort((a, b) => b.revenue - a.revenue)[0]?.category ?? "—";

  const kpis = realtime.data
    ? [
        { label: "Total Revenue", value: fmtCurrency(realtime.data.totalRevenue) },
        { label: "Total Orders", value: realtime.data.totalOrders.toLocaleString() },
        { label: "Top Category", value: topCategory },
        {
          label: "Products Tracked",
          value: products.data ? products.data.length.toLocaleString() : "—",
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
            <ReportExportButton range={range} report="sales" />
          </div>
        </div>
      </Card>

      <ReportLiveBar
        updatedAt={[realtime.dataUpdatedAt, products.dataUpdatedAt, categories.dataUpdatedAt, growth.dataUpdatedAt]}
        hint="Revenue, products and categories recalculate as orders are paid"
      />

      {/* KPI Strip */}
      {realtime.isLoading ? (
        <CardSkeleton />
      ) : realtime.isError ? (
        <ErrorState message="Failed to load metrics" onRetry={() => realtime.refetch()} />
      ) : (
        <KpiStrip kpis={kpis} moduleId="rpt-sales" />
      )}

      {/* Top Products */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Top Products</div>
          {products.isLoading ? (
            <CardSkeleton />
          ) : products.isError ? (
            <ErrorState message="Failed to load products" onRetry={() => products.refetch()} />
          ) : !products.data || products.data.length === 0 ? (
            <EmptyState title="No product data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Rank</th>
                  <th className={styles.th}>Product</th>
                  <th className={styles.th}>Category</th>
                  <th className={styles.th}>Units Sold</th>
                  <th className={styles.th}>Revenue</th>
                  <th className={styles.th}>Avg Price</th>
                  <th className={styles.th}>Stock</th>
                </tr>
              </thead>
              <tbody>
                {[...products.data]
                  .sort((a, b) => b.totalRevenue - a.totalRevenue)
                  .slice(0, 50)
                  .map((row, i) => (
                    <tr key={row.id}>
                      <td className={styles.td}>
                        <span className={styles.rank}>#{i + 1}</span>
                      </td>
                      <td className={styles.td}>
                        <div style={{ fontWeight: 600 }}>{row.name}</div>
                        <div className={styles.muted}>{row.sku}</div>
                      </td>
                      <td className={styles.td}>{row.category}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.unitsSold.toLocaleString()}</td>
                      <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.totalRevenue)}</td>
                      <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.averagePrice)}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.stockLevel.toLocaleString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Category Breakdown</div>
          {categories.isLoading ? (
            <CardSkeleton />
          ) : categories.isError ? (
            <ErrorState message="Failed to load categories" onRetry={() => categories.refetch()} />
          ) : !categories.data || categories.data.length === 0 ? (
            <EmptyState title="No category data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Category</th>
                  <th className={styles.th}>Orders</th>
                  <th className={styles.th}>Revenue</th>
                  <th className={styles.th}>AOV</th>
                  <th className={styles.th}>% of Total</th>
                  <th className={styles.th} style={{ width: "120px" }}></th>
                </tr>
              </thead>
              <tbody>
                {[...categories.data]
                  .sort((a, b) => b.revenue - a.revenue)
                  .map((row) => (
                    <tr key={row.category}>
                      <td className={styles.td}>{row.category}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.orders.toLocaleString()}</td>
                      <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.revenue)}</td>
                      <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.averageOrderValue)}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.percentageOfTotal.toFixed(1)}%</td>
                      <td className={styles.td}>
                        <div className={styles.barCell}>
                          <div className={styles.barTrack}>
                            <div
                              className={styles.bar}
                              style={{ width: `${Math.min(row.percentageOfTotal, 100)}%` }}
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

      {/* Growth Trends */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Growth Trends</div>
          {growth.isLoading ? (
            <CardSkeleton />
          ) : growth.isError ? (
            <ErrorState message="Failed to load growth trends" onRetry={() => growth.refetch()} />
          ) : !growth.data || growth.data.length === 0 ? (
            <EmptyState title="No growth data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Period</th>
                  <th className={styles.th}>Revenue</th>
                  <th className={styles.th}>Orders</th>
                  <th className={styles.th}>Rev Growth</th>
                  <th className={styles.th}>Order Growth</th>
                </tr>
              </thead>
              <tbody>
                {growth.data.map((row) => (
                  <tr key={row.period}>
                    <td className={styles.td}>{row.period}</td>
                    <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.revenue)}</td>
                    <td className={`${styles.td} ${styles.num}`}>{row.orders.toLocaleString()}</td>
                    <td className={styles.td}>
                      <span className={row.revenueGrowth >= 0 ? styles.growthPos : styles.growthNeg}>
                        {fmtGrowth(row.revenueGrowth)}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span className={row.ordersGrowth >= 0 ? styles.growthPos : styles.growthNeg}>
                        {fmtGrowth(row.ordersGrowth)}
                      </span>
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
