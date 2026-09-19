import { useState } from "react";
import {
  RIDER_PERFORMANCE_ROWS,
  RIDER_EARNINGS_ROWS,
  RIDER_INCIDENT_ROWS,
} from "@/services/riders/seed";
import {
  useRidersLive,
  useRidersDirectory,
  useRidersStats,
  useRidersPerformance,
  useRidersEarnings,
  useRidersIncidents,
} from "@/modules/riders/hooks/useRidersData";
import { RiderFleetMap } from "@/modules/riders/components/RiderFleetMap";
import { LiveGpsMap } from "@/modules/riders/components/LiveGpsMap";
import { useLiveRiderPositions } from "@/modules/riders/hooks/useLiveRiderPositions";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useUiStore } from "@/store/uiStore";
import type { Badge as BadgeType } from "@/types/common";
import styles from "./RidersLivePage.module.css";

const TABS = ["Live deliveries", "Live GPS", "Rider directory", "Performance", "Earnings", "Incidents"];

const RIDER_ACTIONS = ["Assign order", "Reassign order", "Call rider", "Mark on break", "Approve settlement", "Raise incident"];

function SimpleTable({ cols, rows }: { cols: string[]; rows: (string | BadgeType)[][] }) {
  return (
    <div className={styles.tableScroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                typeof cell === "string" ? (
                  <td key={j}>{cell}</td>
                ) : (
                  <td key={j}>
                    <Badge label={cell.label} tone={cell.tone} />
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RidersLivePage() {
  const [tab, setTab] = useState(TABS[0] as string);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: liveData } = useRidersLive();
  const { data: dirData } = useRidersDirectory();
  const { data: stats } = useRidersStats();
  const { data: performanceData } = useRidersPerformance();
  const { data: earningsData } = useRidersEarnings();
  const { data: incidentsData } = useRidersIncidents();
  const gpsPositions = useLiveRiderPositions();

  // Use real API data; fall back to seed when the DB is empty
  const liveRiders = liveData ?? [];
  const directory = dirData ?? [];
  const performanceRows = performanceData && performanceData.length > 0 ? performanceData : RIDER_PERFORMANCE_ROWS;
  const earningsRows = earningsData && earningsData.length > 0 ? earningsData : RIDER_EARNINGS_ROWS;
  const incidentRows = incidentsData && incidentsData.length > 0 ? incidentsData : RIDER_INCIDENT_ROWS;

  const [selectedId, setSelectedId] = useState<string | undefined>(liveRiders[0]?.id);
  const selected = liveRiders.find((r) => r.id === selectedId) ?? liveRiders[0];

  return (
    <div className={styles.wrap}>
      <Card className={styles.statsCard}>
        <KpiStrip
          moduleId="riders"
          kpis={[
            { value: stats ? String(stats.online) : "—", label: "Riders online" },
            { value: stats ? String(stats.onDelivery) : "—", label: "On delivery" },
            { value: stats ? String(stats.available) : "—", label: "Available" },
            { value: stats ? String(stats.delayed) : "—", label: "Delayed", color: "var(--red-tx)" },
            { value: stats ? String(stats.unassignedOrders) : "—", label: "Unassigned orders", color: "var(--amber-tx)" },
            { value: stats?.onTimePercent ?? "—", label: "On-time" },
          ]}
        />
      </Card>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Live deliveries" ? (
        <div className={styles.board}>
          <div className={styles.mapCol}>
            <RiderFleetMap riders={liveRiders} selectedId={selectedId} onSelect={setSelectedId} />
            {selected ? (
              <Card className={styles.detailCard}>
                <div className={styles.detailName}>{selected.name}</div>
                <div className={styles.fields}>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Hub</span>
                    <span className={styles.fieldValue}>{selected.hub}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Current order</span>
                    <span className={styles.fieldValue}>{selected.currentOrder}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Zone</span>
                    <span className={styles.fieldValue}>{selected.zone}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>ETA</span>
                    <span className={styles.fieldValue}>{selected.eta}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Vehicle</span>
                    <span className={styles.fieldValue}>{selected.vehicle}</span>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.fieldLabel}>Rating</span>
                    <span className={styles.fieldValue}>★ {selected.rating}</span>
                  </div>
                </div>
                <div className={styles.actionsRow}>
                  {RIDER_ACTIONS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => pushToast(`${a}: ${selected.name}`, "info")}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </Card>
            ) : null}
          </div>

          <Card className={styles.queueCard}>
            <div className={styles.queueTitle}>Delivery queue</div>
            <div className={styles.queueList}>
              {liveRiders.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={styles.queueRow}
                  data-selected={r.id === selectedId}
                  onClick={() => setSelectedId(r.id)}
                >
                  <div className={styles.queueTop}>
                    <span className={styles.queueName}>{r.name}</span>
                    <span className={styles.queueRating}>★ {r.rating}</span>
                  </div>
                  {r.currentOrder !== "—" ? <div className={styles.queueOrder}>{r.currentOrder}</div> : null}
                  <div className={styles.queueMeta}>{r.eta}</div>
                  <Badge label={r.status.label} tone={r.status.tone} />
                </button>
              ))}
            </div>
          </Card>
        </div>
      ) : tab === "Live GPS" ? (
        <Card>
          <div style={{ marginBottom: 8, fontSize: 13, color: "#6b7280" }}>
            {gpsPositions.length === 0
              ? "No riders currently transmitting GPS. Riders push positions every 15–30s while on shift."
              : `${gpsPositions.length} rider${gpsPositions.length === 1 ? "" : "s"} live`}
          </div>
          <LiveGpsMap positions={gpsPositions} onSelect={(id) => pushToast(`Rider ${id}`, "info")} />
        </Card>
      ) : tab === "Rider directory" ? (
        <Card>
          <SimpleTable
            cols={["Rider", "Hub", "Phone", "Zone", "KYC", "Vehicle", "Rating", "Status"]}
            rows={directory.map((r) => [r.name, r.hub, r.phone, r.zone, r.kyc, r.vehicle, r.rating, r.status])}
          />
        </Card>
      ) : tab === "Performance" ? (
        <Card>
          <SimpleTable
            cols={["Rider", "Hub", "Deliveries", "Accept rate", "On-time", "Avg time", "Rating", "Status"]}
            rows={performanceRows}
          />
        </Card>
      ) : tab === "Earnings" ? (
        <Card>
          <SimpleTable
            cols={["Rider", "Hub", "Base", "Incentive", "Deduction", "Net", "Cycle", "Status"]}
            rows={earningsRows}
          />
        </Card>
      ) : (
        <Card>
          <SimpleTable
            cols={["Incident", "Rider", "Type", "Order", "Zone", "Detail", "Age", "Status"]}
            rows={incidentRows}
          />
        </Card>
      )}
    </div>
  );
}
