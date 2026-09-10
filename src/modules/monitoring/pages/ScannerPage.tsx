import { useMemo, useState } from "react";
import { SEED_SCANNER_DEVICES, SEED_SCANNER_FEED } from "@/services/monitoring/scannerSeed";
import { useScannerDevices, useScannerFeed } from "@/modules/monitoring/hooks/useScanner";
import { DARKSTORE_CONFIGS } from "@/services/workspace/data/darkstores";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ScannerFeedEvent } from "@/types/monitoring";
import styles from "./ScannerPage.module.css";

const CONFIG = DARKSTORE_CONFIGS.scanner;
const TABS = CONFIG?.tabs ?? [];

const FEED_TABS = new Set(["Scan activity", "Exceptions", "Audit"]);

export function ScannerPage() {
  const [tab, setTab] = useState(TABS[0] ?? "Devices");

  const { data: apiDevices } = useScannerDevices();
  const { data: apiFeed } = useScannerFeed();

  const devices = apiDevices && apiDevices.length > 0 ? apiDevices : SEED_SCANNER_DEVICES;
  const feedAll = apiFeed && apiFeed.length > 0 ? apiFeed : SEED_SCANNER_FEED;

  const feed = useMemo<ScannerFeedEvent[]>(
    () => (FEED_TABS.has(tab) ? feedAll.filter((e) => e.tab === tab) : []),
    [tab, feedAll]
  );

  return (
    <div className={styles.wrap}>
      {CONFIG ? (
        <Card className={styles.hintCard}>
          <p className={styles.hint}>{CONFIG.hint}</p>
        </Card>
      ) : null}

      {CONFIG ? <KpiStrip kpis={CONFIG.kpis} moduleId="scanner" /> : null}

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Devices" ? (
        devices.length === 0 ? (
          <EmptyState title="No scanners registered" />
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
                  {event.store} · {event.operator} · {event.reference} · {event.device}
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
