import { Link } from "react-router-dom";
import { useExceptions } from "@/modules/monitoring/hooks/useExceptions";
import { useScannerDevices, useScannerFeed } from "@/modules/monitoring/hooks/useScanner";
import { useLiveAlerts } from "@/modules/dashboard/hooks/useLiveAlerts";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { Card } from "@/components/ui/Card";
import type { ExceptionCase, ScannerFeedEvent } from "@/types/monitoring";
import styles from "./LiveOpsFlow.module.css";

const EXCEPTION_FLOW = ["Detected", "Triaged", "Owner assigned", "Resolved"];
const SCANNER_FLOW = ["Heartbeat", "Scan received", "Exception", "Audit"];
const ALERT_FLOW = ["Event", "Rule matched", "Sent", "Delivered"];

function exceptionStep(items: ExceptionCase[]): number {
  const open = items.filter((item) => item.category !== "Resolved");
  if (!items.length) return 0;
  if (!open.length) return 3;
  if (open.some((item) => item.owner && item.owner !== "Unassigned")) return 2;
  return 0;
}

function scannerStep(feed: ScannerFeedEvent[]): number {
  if (feed.some((event) => event.tab === "Exceptions")) return 2;
  if (feed.some((event) => event.tab === "Audit")) return 3;
  if (feed.length > 0) return 1;
  return 0;
}

function FlowSteps({ steps, active }: { steps: string[]; active: number }) {
  return (
    <div className={styles.flow}>
      {steps.map((step, index) => (
        <span key={step} className={styles.step} data-active={index === active} data-done={index < active}>
          {step}
        </span>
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

  const exceptionRows = exceptions.data ?? [];
  const openExceptions = exceptionRows.filter((item) => item.category !== "Resolved");
  const deviceRows = devices.data ?? [];
  const feedRows = feed.data ?? [];
  const online = deviceRows.filter((device) => device.status.tone === "green").length;
  const alertRows = (alerts.data ?? []).filter((alert) => alert.id !== "alerts-unavailable");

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
          <FlowSteps steps={EXCEPTION_FLOW} active={exceptionStep(exceptionRows)} />
          {exceptions.isError ? (
            <p className={styles.empty}>Couldn't load exceptions.</p>
          ) : openExceptions.length === 0 ? (
            <p className={styles.empty}>No open exceptions.</p>
          ) : (
            <ul className={styles.list}>
              {openExceptions.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <span className={styles.rowTitle}>{item.order}</span>
                  <span className={styles.rowMeta}>{item.type} · {item.store} · {item.age}</span>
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
          <FlowSteps steps={SCANNER_FLOW} active={scannerStep(feedRows)} />
          {devices.isError ? (
            <p className={styles.empty}>Couldn't load scanners.</p>
          ) : feedRows.length === 0 ? (
            <p className={styles.empty}>{deviceRows.length === 0 ? "No scanners reporting." : "Waiting for the next scan."}</p>
          ) : (
            <ul className={styles.list}>
              {feedRows.slice(0, 3).map((event) => (
                <li key={event.id}>
                  <span className={styles.rowTitle}>{event.action}</span>
                  <span className={styles.rowMeta}>{event.time} · {event.device} · {event.reference}</span>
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
          <FlowSteps steps={ALERT_FLOW} active={alertRows.length > 0 ? 2 : 3} />
          {alerts.isError ? (
            <p className={styles.empty}>Couldn't load alerts.</p>
          ) : alertRows.length === 0 ? (
            <p className={styles.empty}>No active alerts.</p>
          ) : (
            <ul className={styles.list}>
              {alertRows.slice(0, 3).map((alert) => (
                <li key={alert.id}>
                  <span className={styles.rowTitle}>{alert.title}</span>
                  <span className={styles.rowMeta}>{alert.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
