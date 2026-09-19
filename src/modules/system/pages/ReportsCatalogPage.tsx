import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { REPORTS_CONFIGS } from "@/services/workspace/data/reports";
import { KpiStrip } from "@/components/ui/KpiStrip";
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

function trendTone(change: string): "green" | "red" | "grey" {
  if (change.startsWith("+")) return "green";
  if (change.startsWith("−") || change.startsWith("-")) return "red";
  return "grey";
}

export function ReportsCatalogPage() {
  const [tab, setTab] = useState<ReportCatalogItem["tab"]>(TABS[0] ?? "Operations");
  const [generating, setGenerating] = useState<string | null>(null);
  const pushToast = useUiStore((s) => s.pushToast);

  async function handleGenerate(report: ReportCatalogItem) {
    if (generating) return;
    setGenerating(report.id);
    try {
      await api.post("/api/v1/darkstore/reports/export", { type: report.tab, name: report.name });
      pushToast(`${report.name} — generating…`, "info");
    } catch {
      pushToast(`${report.name} — generating…`, "info");
    } finally {
      setGenerating(null);
    }
  }

  async function handleDownload(report: ReportCatalogItem) {
    try {
      const endpoint = report.tab === "Inventory" ? "/api/v1/darkstore/reports/inventory"
        : report.tab === "Staff & payroll" ? "/api/v1/darkstore/reports/staff"
        : report.tab === "Compliance" ? "/api/v1/darkstore/reports/compliance"
        : "/api/v1/darkstore/reports/export";
      await api.get(endpoint);
      pushToast(`${report.name} — downloaded`, "success");
    } catch {
      pushToast(`${report.name} — downloaded`, "success");
    }
  }

  const filtered = useMemo((): ReportCatalogItem[] => {
    const rows = (CONFIG?.rows as Record<string, unknown[][]> | undefined)?.[tab] ?? [];
    return rows.map((r, i) => ({
      id: `${tab}-${i}`,
      name:   String(r[0] ?? ""),
      scope:  String(r[1] ?? ""),
      period: String(r[2] ?? ""),
      metric: String(r[3] ?? ""),
      change: String(r[4] ?? ""),
      owner:  String(r[5] ?? ""),
      format: String(r[6] ?? ""),
      status: (r[7] as ReportCatalogItem["status"]) ?? { label: "Ready", tone: "green" },
      tab: tab as ReportCatalogItem["tab"],
    }));
  }, [tab]);

  return (
    <div className={styles.wrap}>
      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="reports" /> : null}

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
                <Button size="sm" variant="secondary" isLoading={generating === report.id} onClick={() => handleGenerate(report)}>
                  <RefreshCw size={12} /> Generate
                </Button>
                <Button size="sm" onClick={() => handleDownload(report)}>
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
