import { useState } from "react";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { ReportExportButton } from "@/modules/analytics/components/ReportExportButton";
import { ReportLiveBar } from "@/modules/analytics/components/ReportLiveBar";
import {
  useCustomerMetrics,
  usePaymentMethods,
  useRegional,
} from "@/modules/analytics/hooks/useAnalytics";
import type { AnalyticsRange } from "@/services/analytics";
import styles from "./CustomerReportPage.module.css";

const RANGES: AnalyticsRange[] = ["24h", "7d", "30d", "90d"];

function fmtCurrency(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${Math.round(n)}`;
}

export function CustomerReportPage() {
  const [range, setRange] = useState<AnalyticsRange>("30d");

  const customers = useCustomerMetrics(range);
  const payments = usePaymentMethods(range);
  const regional = useRegional(range);

  const kpis = customers.data
    ? [
        { label: "Total Customers", value: customers.data.totalCustomers.toLocaleString() },
        { label: "New Customers", value: customers.data.newCustomers.toLocaleString() },
        { label: "Avg Lifetime Value", value: fmtCurrency(customers.data.averageLifetimeValue) },
        {
          label: "Retention Rate",
          value: `${customers.data.customerRetentionRate.toFixed(1)}%`,
          color: customers.data.customerRetentionRate >= 70 ? "var(--green)" : "var(--amber)",
        },
        {
          label: "Churn Rate",
          value: `${customers.data.churnRate.toFixed(1)}%`,
          color: customers.data.churnRate <= 10 ? "var(--green)" : "var(--red)",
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
            <ReportExportButton range={range} report="customers" />
          </div>
        </div>
      </Card>

      <ReportLiveBar
        updatedAt={[customers.dataUpdatedAt, payments.dataUpdatedAt, regional.dataUpdatedAt]}
        hint="Customers, payments and regions recalculate as orders come in"
      />

      {/* KPI Strip */}
      {customers.isLoading ? (
        <CardSkeleton />
      ) : customers.isError ? (
        <ErrorState message="Failed to load customer metrics" onRetry={() => customers.refetch()} />
      ) : (
        <KpiStrip kpis={kpis} moduleId="rpt-customer" />
      )}

      {/* Payment Methods */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Payment Methods</div>
          {payments.isLoading ? (
            <CardSkeleton />
          ) : payments.isError ? (
            <ErrorState message="Failed to load payment methods" onRetry={() => payments.refetch()} />
          ) : !payments.data || payments.data.length === 0 ? (
            <EmptyState title="No payment method data" />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Method</th>
                  <th className={styles.th}>Transactions</th>
                  <th className={styles.th}>Revenue</th>
                  <th className={styles.th}>%</th>
                  <th className={styles.th} style={{ width: "140px" }}></th>
                </tr>
              </thead>
              <tbody>
                {[...payments.data]
                  .sort((a, b) => b.revenue - a.revenue)
                  .map((row) => (
                    <tr key={row.method}>
                      <td className={styles.td}>{row.method}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.transactions.toLocaleString()}</td>
                      <td className={`${styles.td} ${styles.num}`}>{fmtCurrency(row.revenue)}</td>
                      <td className={`${styles.td} ${styles.num}`}>{row.percentage.toFixed(1)}%</td>
                      <td className={styles.td}>
                        <div className={styles.barCell}>
                          <div className={styles.barTrack}>
                            <div
                              className={styles.bar}
                              style={{ width: `${Math.min(row.percentage, 100)}%` }}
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

      {/* Regional Customer Breakdown */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Regional Customer Breakdown</div>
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
                  .sort((a, b) => b.activeUsers - a.activeUsers)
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

      {/* Customer Metrics Summary */}
      <Card>
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Customer Metrics Summary</div>
          {customers.isLoading ? (
            <CardSkeleton />
          ) : customers.isError ? (
            <ErrorState message="Failed to load customer metrics" onRetry={() => customers.refetch()} />
          ) : !customers.data ? (
            <EmptyState title="No customer data" />
          ) : (
            <div className={styles.metricsGrid}>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Total Customers</div>
                <div className={styles.metricValue}>{customers.data.totalCustomers.toLocaleString()}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>New Customers</div>
                <div className={styles.metricValue}>{customers.data.newCustomers.toLocaleString()}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Returning Customers</div>
                <div className={styles.metricValue}>{customers.data.returningCustomers.toLocaleString()}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Retention Rate</div>
                <div className={styles.metricValue}>{customers.data.customerRetentionRate.toFixed(1)}%</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Avg Lifetime Value</div>
                <div className={styles.metricValue}>{fmtCurrency(customers.data.averageLifetimeValue)}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Churn Rate</div>
                <div className={styles.metricValue}>{customers.data.churnRate.toFixed(1)}%</div>
              </div>
              {customers.data.signups != null && (
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>New Sign-ups</div>
                  <div className={styles.metricValue}>{customers.data.signups.toLocaleString()}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
