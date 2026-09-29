import { useMemo, useRef, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { REPORTS_CONFIGS } from "@/services/workspace/data/reports";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import { api } from "@/lib/apiClient";
import type { ReportCatalogItem } from "@/types/system";
import styles from "./ReportsCatalogPage.module.css";

const CONFIG = REPORTS_CONFIGS.reports;
const TABS = (CONFIG?.tabs ?? []) as ReportCatalogItem["tab"][];

const LIVE_REPORTS: ReportCatalogItem[] = [
  {
    id: "overview",
    name: "Orders overview",
    scope: "All stores",
    period: "Last 30 days",
    metric: "Collected revenue by day",
    change: "Live",
    owner: "Analytics",
    format: "JSON",
    status: { label: "Live", tone: "green" },
    tab: "Operations",
  },
  {
    id: "financial-summary",
    name: "Collected revenue",
    scope: "Paid orders only",
    period: "Last 30 days",
    metric: "Excludes unsettled COD",
    change: "Live",
    owner: "Analytics",
    format: "JSON",
    status: { label: "Live", tone: "green" },
    tab: "Operations",
  },
  {
    id: "orders-by-hour",
    name: "Orders by hour",
    scope: "All stores",
    period: "Last 7 days",
    metric: "Order timing",
    change: "Live",
    owner: "Analytics",
    format: "JSON",
    status: { label: "Live", tone: "green" },
    tab: "Operations",
  },
];

function trendTone(change: string): "green" | "red" | "grey" {
  if (change.startsWith("+")) return "green";
  if (change.startsWith("−") || change.startsWith("-")) return "red";
  return "grey";
}

export function ReportsCatalogPage() {
  const [tab, setTab] = useState<ReportCatalogItem["tab"]>(TABS[0] ?? "Operations");
  const [generating, setGenerating] = useState<string | null>(null);
  const pushToast = useUiStore((s) => s.pushToast);
  const inflight = useRef(false);

  async function loadReport(report: ReportCatalogItem) {
    if (inflight.current) return;
    inflight.current = true;
    setGenerating(report.id);
    try {
      await api.get(`/api/v1/admin/analytics/export?format=json&range=30d&report=${encodeURIComponent(report.id)}`);
      pushToast(`${report.name} loaded from analytics`, "success");
    } catch (err) {
      pushToast((err as Error).message || `Couldn't load ${report.name}`, "error");
    } finally {
      inflight.current = false;
      setGenerating(null);
    }
  }

  const filtered = useMemo((): ReportCatalogItem[] => LIVE_REPORTS.filter((report) => report.tab === tab), [tab]);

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
                <Button size="sm" variant="secondary" isLoading={generating === report.id} disabled={generating !== null} onClick={() => loadReport(report)}>
                  <RefreshCw size={12} /> Generate
                </Button>
                <Button size="sm" isLoading={generating === report.id} disabled={generating !== null} onClick={() => loadReport(report)}>
                  <Download size={12} /> Download
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
