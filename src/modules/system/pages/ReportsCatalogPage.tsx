import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { SEED_REPORT_CATALOG } from "@/services/system/reportsSeed";
import { REPORTS_CONFIGS } from "@/services/workspace/data/reports";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import type { ReportCatalogItem } from "@/types/system";
import styles from "./ReportsCatalogPage.module.css";

const CONFIG = REPORTS_CONFIGS.reports;
const TABS = (CONFIG?.tabs ?? []) as ReportCatalogItem["tab"][];

function trendTone(change: string): "green" | "red" | "grey" {
  if (change.startsWith("+")) return "green";
  if (change.startsWith("−") || change.startsWith("-")) return "red";
  return "grey";
}

/** The "All Reports" catalog index — read-only; "Generate" / "Download" just toast a
 * confirmation, there's nothing to actually persist here (spec, no service needed). */
export function ReportsCatalogPage() {
  const [tab, setTab] = useState<ReportCatalogItem["tab"]>(TABS[0] ?? "Operations");
  const pushToast = useUiStore((s) => s.pushToast);

  const filtered = useMemo(() => SEED_REPORT_CATALOG.filter((r) => r.tab === tab), [tab]);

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
                <Button size="sm" variant="secondary" onClick={() => pushToast(`${report.name} — generating…`, "info")}>
                  <RefreshCw size={12} /> Generate
                </Button>
                <Button size="sm" onClick={() => pushToast(`${report.name} — downloaded`, "success")}>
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
