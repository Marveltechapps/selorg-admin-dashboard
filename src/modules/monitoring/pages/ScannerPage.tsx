import { useMemo, useState } from "react";
import { useScannerLive } from "@/modules/monitoring/hooks/useScanner";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import type { ScannerFeedEvent } from "@/types/monitoring";
import styles from "./ScannerPage.module.css";

const CONFIG = DARKSTORE_CONFIGS.scanner;
const TABS = CONFIG?.tabs ?? [];

const FEED_TABS = new Set(["Scan activity", "Exceptions", "Audit"]);

const isToday = (iso?: string | null) => !!iso && new Date(iso).toDateString() === new Date().toDateString();

export function ScannerPage() {
  const [tab, setTab] = useState(TABS[0] ?? "Devices");
  const connected = useOpsConnection();
  const { data, isLoading, isError, refetch, dataUpdatedAt } = useScannerLive();

  const devices = data?.devices ?? [];
  const feedAll = data?.feed ?? [];

  const feed = useMemo<ScannerFeedEvent[]>(
    () => (FEED_TABS.has(tab) ? feedAll.filter((e) => e.tab === tab) : []),
    [tab, feedAll]
  );

  if (isLoading) return <CardSkeleton />;
  if (isError || !data) return <ErrorState message="Couldn't load scanner activity." onRetry={() => refetch()} />;

  const online = devices.filter((d) => d.status.label === "Online").length;
  const todayEvents = feedAll.filter((e) => isToday(e.at));
  const summary = data.summary ?? {
    scansToday: todayEvents.filter((e) => e.action.startsWith("Item scan")).length,
    failedToday: todayEvents.filter((e) => e.action.startsWith("Item scan") && e.tab === "Exceptions").length,
    verifiedToday: todayEvents.filter((e) => e.action === "Order verify").length,
    openIssues: feedAll.filter((e) => e.status.label === "Open").length,
  };

  return (
    <div className={styles.wrap}>
      {CONFIG ? (
        <Card className={styles.hintCard}>
          <p className={styles.hint}>{CONFIG.hint}</p>
        </Card>
      ) : null}

      <LiveBar connected={connected} updatedAt={dataUpdatedAt} hint="New scans, handovers and device issues appear as they happen" />

      <KpiStrip
        moduleId="scanner"
        kpis={[
          { value: String(devices.length), label: "Devices" },
          { value: String(online), label: "Online" },
          { value: summary.scansToday.toLocaleString(), label: "Item scans today" },
          { value: summary.verifiedToday.toLocaleString(), label: "Orders verified today" },
          { value: String(summary.failedToday), label: "Failed scans today", color: summary.failedToday ? "var(--red-tx)" : undefined },
          { value: String(summary.openIssues), label: "Open device issues", color: summary.openIssues ? "var(--amber-tx)" : undefined },
        ]}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Devices" ? (
        devices.length === 0 ? (
          <EmptyState title="No scanners registered" description="Handhelds appear here once they are registered or report a device ID with their scans." />
        ) : (
          <div className={styles.deviceGrid}>
            {devices.map((device) => (
              <Card key={device.id} className={styles.deviceCard}>
                <div className={styles.deviceHeader}>
                  <div className={styles.deviceTop}>
                    <span className={styles.statusDot} data-tone={device.status.tone} />
                    <span className={styles.deviceId}>{device.id}</span>
                  </div>
                  <Badge label={device.status.label} tone={device.status.tone} />
                </div>
                <div className={styles.deviceStore}>{device.store}</div>
                <div className={styles.deviceOperator}>{device.operator}</div>
                <div className={styles.deviceFields}>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Network</span>
                    <span className={styles.fieldValue}>{device.network}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Last sync</span>
                    <span className={styles.fieldValue}>{device.lastSync}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Scans today</span>
                    <span className={styles.fieldValue}>{device.scansToday}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : feed.length === 0 ? (
        <EmptyState title={`No events in "${tab}"`} />
      ) : (
        <Card className={styles.feedCard}>
          {feed.map((event) => (
            <div key={event.id} className={styles.feedRow} data-tone={event.status.tone}>
              <span className={styles.feedTime}>{event.time}</span>
              <div className={styles.feedBody}>
                <div className={styles.feedTop}>
                  <span className={styles.feedAction}>{event.action}</span>
                  <Badge label={event.status.label} tone={event.status.tone} />
                </div>
                <div className={styles.feedMeta}>
                  {[event.store, event.operator, event.reference, event.device].filter((part) => part && part !== "—").join(" · ")}
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
