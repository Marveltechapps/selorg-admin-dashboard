import type { HourlyBar } from "@/modules/dashboard/types";
import type { DashboardRange } from "@/modules/dashboard/hooks/useDashboard";
import { Card } from "@/components/ui/Card";
import styles from "./OrderFlowChart.module.css";

const RANGE_LABEL: Record<DashboardRange, string> = {
  "7d": "last 7 days",
  "30d": "last 30 days",
  "90d": "last 90 days",
};

export function OrderFlowChart({ hourly, range = "30d" }: { hourly: HourlyBar[]; range?: DashboardRange }) {
  const hasData = hourly.some((h) => h.heightPct > 0);

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <div>
          <div className={styles.title}>Order flow by hour</div>
          <div className={styles.sub}>Orders per hour · {RANGE_LABEL[range]}</div>
        </div>
        {hasData && (
          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={styles.legendDot} data-tone="brand" />
              Delivered
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendDot} data-tone="pending" />
              In progress
            </span>
          </div>
        )}
      </div>
      {hasData ? (
        <div className={styles.chart}>
          {hourly.map((h) => (
            <div key={h.hour} className={styles.col}>
              <div className={styles.bar} style={{ height: `${h.heightPct}%` }}>
                <div className={styles.pending} style={{ height: `${h.pendingPct}%` }} />
                <div className={styles.delivered} />
              </div>
              <div className={styles.hourLabel}>{h.hour}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.chart} style={{ alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: "var(--mu)", fontSize: 13, fontWeight: 600 }}>No hourly data yet</span>
        </div>
      )}
    </Card>
  );
}
