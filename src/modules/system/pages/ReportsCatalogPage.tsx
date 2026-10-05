import { useMemo, useState } from "react";
import { REPORTS_CONFIGS } from "@/services/workspace/data/reports";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReportExportButton } from "@/modules/analytics/components/ReportExportButton";
import type { ReportExportKind } from "@/modules/analytics/components/ReportExportButton";
import type { AnalyticsRange } from "@/services/analytics";
import type { ReportCatalogItem } from "@/types/system";
import styles from "./ReportsCatalogPage.module.css";

const CONFIG = REPORTS_CONFIGS.reports;
const TABS = (CONFIG?.tabs ?? []) as ReportCatalogItem["tab"][];

const LIVE_STATUS: ReportCatalogItem["status"] = { label: "Live", tone: "green" };
const ALL_FORMATS = "XLSX / CSV / PDF / JSON";

type CatalogReport = ReportCatalogItem & { report: ReportExportKind; range: AnalyticsRange };

function live(
  report: ReportExportKind,
  range: AnalyticsRange,
  tab: ReportCatalogItem["tab"],
  fields: Pick<ReportCatalogItem, "name" | "scope" | "period" | "metric" | "owner">
): CatalogReport {
  return { id: report, report, range, tab, change: "Live", format: ALL_FORMATS, status: LIVE_STATUS, ...fields };
}

const LIVE_REPORTS: CatalogReport[] = [
  live("overview", "30d", "Operations", {
    name: "Orders overview",
    scope: "All stores",
    period: "Last 30 days",
    metric: "Orders, revenue and customers by day",
    owner: "Analytics",
  }),
  live("orders-by-hour", "7d", "Operations", {
    name: "Orders by hour",
    scope: "All stores",
    period: "Last 7 days",
    metric: "Order timing",
    owner: "Analytics",
  }),
  live("operations", "30d", "Operations", {
    name: "Fulfilment & SLA",
    scope: "All stores",
    period: "Last 30 days",
    metric: "Fulfilment, cancellations, on-time delivery, by city",
    owner: "Ops",
  }),
  live("supply-chain", "30d", "Supply chain", {
    name: "Warehouse → dark store transfers",
    scope: "All warehouses",
    period: "Last 30 days",
    metric: "Volume, discrepancy % and lead time per store",
    owner: "Warehouse",
  }),
  live("sales", "30d", "Sales", {
    name: "Sales performance",
    scope: "All stores",
    period: "Last 30 days",
    metric: "Products, categories and growth",
    owner: "Finance",
  }),
  live("overall", "30d", "Sales", {
    name: "Revenue by category",
    scope: "Paid orders only",
    period: "Last 30 days",
    metric: "Category share of collected revenue",
    owner: "Finance",
  }),
  live("inventory", "30d", "Inventory", {
    name: "Inventory health",
    scope: "Active products",
    period: "Current snapshot",
    metric: "Stock vs low-stock threshold, low stock first",
    owner: "Warehouse",
  }),
  live("riders", "7d", "Rider", {
    name: "Rider performance",
    scope: "All hubs",
    period: "Last 7 days",
    metric: "Deliveries, on-time %, shifts and hours",
    owner: "Delivery",
  }),
  live("financial-summary", "30d", "Finance", {
    name: "Collected revenue",
    scope: "Paid orders only",
    period: "Last 30 days",
    metric: "Excludes unsettled COD",
    owner: "Finance",
  }),
  live("payments", "30d", "Finance", {
    name: "Payment method mix",
    scope: "All stores",
    period: "Last 30 days",
    metric: "UPI, card and COD share of collected revenue",
    owner: "Finance",
  }),
];

function trendTone(change: string): "green" | "red" | "grey" {
  if (change.startsWith("+")) return "green";
  if (change.startsWith("−") || change.startsWith("-")) return "red";
  return "grey";
}

export function ReportsCatalogPage() {
  const [tab, setTab] = useState<ReportCatalogItem["tab"]>(TABS[0] ?? "Operations");
  const filtered = useMemo(() => LIVE_REPORTS.filter((report) => report.tab === tab), [tab]);

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No reports in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((report) => (
            <Card key={report.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.name}>{report.name}</div>
                <Badge label={report.status.label} tone={report.status.tone} />
              </div>
              <div className={styles.scope}>
                {report.scope} · {report.period}
              </div>

              <div className={styles.metricRow}>
                <span className={styles.metric}>{report.metric}</span>
                <span className={styles.change} data-tone={trendTone(report.change)}>
                  {report.change}
                </span>
              </div>

              <div className={styles.footerRow}>
                <div className={styles.formats}>
                  {report.format.split(" / ").map((f) => (
                    <span key={f} className={styles.formatTag}>
                      {f}
                    </span>
                  ))}
                </div>
                <span className={styles.owner}>{report.owner}</span>
              </div>

              <div className={styles.actionsRow}>
                <ReportExportButton range={report.range} report={report.report} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
