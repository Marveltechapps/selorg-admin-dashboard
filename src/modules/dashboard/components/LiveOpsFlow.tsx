import { useState } from "react";
import { Link } from "react-router-dom";
import { useExceptions } from "@/modules/monitoring/hooks/useExceptions";
import { useScannerDevices, useScannerFeed } from "@/modules/monitoring/hooks/useScanner";
import { useLiveAlerts } from "@/modules/dashboard/hooks/useLiveAlerts";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { Card } from "@/components/ui/Card";
import type { DashboardAlert } from "@/modules/dashboard/types";
import type { ExceptionCase, ScannerDevice, ScannerFeedEvent } from "@/types/monitoring";
import styles from "./LiveOpsFlow.module.css";

const EXCEPTION_FLOW = ["Detected", "Triaged", "Owner assigned", "Resolved"];
const SCANNER_FLOW = ["Heartbeat", "Scan received", "Exception", "Audit"];
const ALERT_FLOW = ["All", "Critical", "Warning", "Info"];

const isAssigned = (item: ExceptionCase) => Boolean(item.owner) && item.owner !== "Unassigned";

const EXCEPTION_FILTERS: ((item: ExceptionCase) => boolean)[] = [
  (item) => item.category !== "Resolved",
  (item) => item.category !== "Resolved" && !isAssigned(item),
  (item) => item.category !== "Resolved" && isAssigned(item),
  (item) => item.category === "Resolved",
];

const EXCEPTION_EMPTY = ["No open exceptions.", "Nothing waiting for an owner.", "No exceptions with an owner.", "No resolved exceptions."];

const SCANNER_FEED_TAB: (ScannerFeedEvent["tab"] | null)[] = [null, "Scan activity", "Exceptions", "Audit"];

const SCANNER_EMPTY = ["No scanners reporting.", "No scans received yet.", "No scanner exceptions.", "No audit entries."];

const ALERT_SEVERITY: (DashboardAlert["severity"] | null)[] = [null, "critical", "warning", "info"];

const ALERT_EMPTY = ["No active alerts.", "No critical alerts.", "No warnings.", "No info alerts."];

function exceptionStep(items: ExceptionCase[]): number {
  const open = items.filter((item) => item.category !== "Resolved");
  if (!items.length) return 0;
  if (!open.length) return 3;
  if (open.some(isAssigned)) return 2;
  return 0;
}

function scannerStep(feed: ScannerFeedEvent[]): number {
  if (feed.some((event) => event.tab === "Exceptions")) return 2;
  if (feed.some((event) => event.tab === "Audit")) return 3;
  if (feed.length > 0) return 1;
  return 0;
}

function FlowTabs({
  steps,
  selected,
  counts,
  onSelect,
  label,
}: {
  steps: string[];
  selected: number;
  counts: number[];
  onSelect: (index: number) => void;
  label: string;
}) {
  return (
    <div className={styles.flow} role="tablist" aria-label={label}>
      {steps.map((step, index) => (
        <button
          key={step}
          type="button"
          role="tab"
          aria-selected={index === selected}
          className={styles.step}
          data-active={index === selected}
          onClick={() => onSelect(index)}
        >
          {step}
          <span className={styles.stepCount}>{counts[index]}</span>
        </button>
      ))}
    </div>
  );
}

export function LiveOpsFlow() {
  const connected = useOpsConnection();
  const exceptions = useExceptions();
  const devices = useScannerDevices();
  const feed = useScannerFeed();
  const alerts = useLiveAlerts();

  const [exceptionTab, setExceptionTab] = useState<number | null>(null);
  const [scannerTab, setScannerTab] = useState<number | null>(null);
  const [alertTab, setAlertTab] = useState(0);

  const exceptionRows = exceptions.data ?? [];
  const openExceptions = exceptionRows.filter(EXCEPTION_FILTERS[0]!);
  const deviceRows = devices.data ?? [];
  const feedRows = feed.data ?? [];
  const online = deviceRows.filter((device) => device.status.tone === "green").length;
  const alertRows = (alerts.data ?? []).filter((alert) => alert.id !== "alerts-unavailable");

  const activeException = exceptionTab ?? exceptionStep(exceptionRows);
  const exceptionCounts = EXCEPTION_FILTERS.map((filter) => exceptionRows.filter(filter).length);
  const visibleExceptions = exceptionRows.filter(EXCEPTION_FILTERS[activeException]!);

  const activeScanner = scannerTab ?? scannerStep(feedRows);
  const scannerCounts = SCANNER_FEED_TAB.map((tab) => (tab ? feedRows.filter((event) => event.tab === tab).length : deviceRows.length));
  const scannerFeedTab = SCANNER_FEED_TAB[activeScanner];
  const visibleFeed = scannerFeedTab ? feedRows.filter((event) => event.tab === scannerFeedTab) : [];

  const alertCounts = ALERT_SEVERITY.map((sev) => (sev ? alertRows.filter((alert) => alert.severity === sev).length : alertRows.length));
  const alertSeverity = ALERT_SEVERITY[alertTab];
  const visibleAlerts = alertSeverity ? alertRows.filter((alert) => alert.severity === alertSeverity) : alertRows;

  return (
    <section className={styles.wrap}>
      <div className={styles.head}>
        <div>
          <div className={styles.title}>Live operations</div>
          <div className={styles.sub}>Exception Centre, scanner, and alerts update as work happens</div>
        </div>
        <span className={styles.live} data-on={connected}>
          <span className={styles.liveDot} />
          {connected ? "Live" : "Refreshing"}
        </span>
      </div>

      <div className={styles.grid}>
        <Card className={styles.card}>
          <div className={styles.cardTop}>
            <Link to="/exceptions" className={styles.cardTitle}>Exception Centre</Link>
            <span className={styles.count}>{openExceptions.length} open</span>
          </div>
          <FlowTabs label="Exception stages" steps={EXCEPTION_FLOW} selected={activeException} counts={exceptionCounts} onSelect={setExceptionTab} />
          {exceptions.isError ? (
            <p className={styles.empty}>Couldn't load exceptions.</p>
          ) : visibleExceptions.length === 0 ? (
            <p className={styles.empty}>{EXCEPTION_EMPTY[activeException]}</p>
          ) : (
            <ul className={styles.list}>
              {visibleExceptions.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <Link to="/exceptions" className={styles.rowLink}>
                    <span className={styles.rowTitle}>{item.order}</span>
                    <span className={styles.rowMeta}>
                      {item.type} · {item.store} · {activeException === 2 ? item.owner : item.age}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className={styles.card}>
          <div className={styles.cardTop}>
            <Link to="/scanner" className={styles.cardTitle}>Scanner operations</Link>
            <span className={styles.count}>{online}/{deviceRows.length} online</span>
          </div>
          <FlowTabs label="Scanner stages" steps={SCANNER_FLOW} selected={activeScanner} counts={scannerCounts} onSelect={setScannerTab} />
          {devices.isError || feed.isError ? (
            <p className={styles.empty}>Couldn't load scanners.</p>
          ) : scannerFeedTab === null ? (
            deviceRows.length === 0 ? (
              <p className={styles.empty}>{SCANNER_EMPTY[0]}</p>
            ) : (
              <ul className={styles.list}>
                {deviceRows.slice(0, 3).map((device: ScannerDevice) => (
                  <li key={device.id}>
                    <Link to="/scanner" className={styles.rowLink}>
                      <span className={styles.rowTitle}>{device.id} · {device.status.label}</span>
                      <span className={styles.rowMeta}>{device.store} · last sync {device.lastSync} · {device.scansToday} scans today</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          ) : visibleFeed.length === 0 ? (
            <p className={styles.empty}>{SCANNER_EMPTY[activeScanner]}</p>
          ) : (
            <ul className={styles.list}>
              {visibleFeed.slice(0, 3).map((event) => (
                <li key={event.id}>
                  <Link to="/scanner" className={styles.rowLink}>
                    <span className={styles.rowTitle}>{event.action}</span>
                    <span className={styles.rowMeta}>{event.time} · {event.device} · {event.reference}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className={styles.card}>
          <div className={styles.cardTop}>
            <Link to="/notifications" className={styles.cardTitle}>Alerts</Link>
            <span className={styles.count}>{alertRows.length} active</span>
          </div>
          <FlowTabs label="Alert severity" steps={ALERT_FLOW} selected={alertTab} counts={alertCounts} onSelect={setAlertTab} />
          {alerts.isError ? (
            <p className={styles.empty}>Couldn't load alerts.</p>
          ) : visibleAlerts.length === 0 ? (
            <p className={styles.empty}>{ALERT_EMPTY[alertTab]}</p>
          ) : (
            <ul className={styles.list}>
              {visibleAlerts.slice(0, 3).map((alert) => (
                <li key={alert.id}>
                  <Link to={alert.linkTo} className={styles.rowLink}>
                    <span className={styles.rowTitle}>{alert.title}</span>
                    <span className={styles.rowMeta}>{alert.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
