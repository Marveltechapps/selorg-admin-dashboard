import { useState } from "react";
import {
  useRidersLive,
  useRidersDirectory,
  useRidersStats,
  useRidersPerformance,
  useRidersEarnings,
  useRidersIncidents,
  useUnassignedOrders,
  useAssignOrder,
} from "@/modules/riders/hooks/useRidersData";
import { RiderFleetMap } from "@/modules/riders/components/RiderFleetMap";
import { LiveGpsMap } from "@/modules/riders/components/LiveGpsMap";
import { useLiveRiderPositions } from "@/modules/riders/hooks/useLiveRiderPositions";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import type { Badge as BadgeType } from "@/types/common";
import type { LiveRider } from "@/types/rider";
import type { UnassignedOrder } from "@/services/riders/ridersService";
import styles from "./RidersLivePage.module.css";

const TABS = ["Live deliveries", "Live GPS", "Rider directory", "Performance", "Earnings", "Incidents"];

const OTHER_ACTIONS = ["Call rider", "Mark on break", "Approve settlement", "Raise incident"];

function priorityTone(p: string): "red" | "amber" | "grey" {
  if (p === "high") return "red";
  if (p === "medium") return "amber";
  return "grey";
}

function AssignOrderModal({
  open,
  onClose,
  rider,
}: {
  open: boolean;
  onClose: () => void;
  rider: LiveRider;
}) {
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { data: orders, isLoading, isError, refetch } = useUnassignedOrders(open, search.trim() || undefined);
  const assign = useAssignOrder();
  const pushToast = useUiStore((s) => s.pushToast);

  function close() {
    onClose();
    setSelectedOrderId("");
    setSearch("");
    setError(null);
  }

  function handleConfirm() {
    if (!selectedOrderId || assign.isPending) return;
    setError(null);
    assign.mutate(
      { orderId: selectedOrderId, riderId: rider.id },
      {
        onSuccess: (res) => {
          pushToast(`${res.orderNumber} assigned to ${res.riderName}`, "success");
          close();
        },
        onError: (e) => {
          setError((e as Error).message || "Couldn't assign the order");
          void refetch();
        },
      }
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v) close(); }}
      title={`Assign order — ${rider.name}`}
      description="Orders waiting for a rider, oldest first. The rider gets the order in the app immediately."
      footer={
        <>
          <Button onClick={close} disabled={assign.isPending}>Cancel</Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            disabled={!selectedOrderId || assign.isPending}
            isLoading={assign.isPending}
          >
            Confirm assignment
          </Button>
        </>
      }
    >
      <input
        className={styles.searchInput}
        placeholder="Search order number or customer"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        maxLength={40}
      />
      {error ? <div className={styles.errorNote} role="alert">{error}</div> : null}
      {isLoading ? (
        <div style={{ padding: "16px 0", color: "var(--mu)", fontSize: 13 }}>Loading orders…</div>
      ) : isError ? (
        <div style={{ padding: "16px 0", color: "var(--red-tx)", fontSize: 13 }}>Couldn't load orders.</div>
      ) : !orders?.length ? (
        <div style={{ padding: "16px 0", color: "var(--mu)", fontSize: 13 }}>No orders are waiting for a rider.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto" }}>
          {(orders as UnassignedOrder[]).map((o) => (
            <label
              key={o.id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                padding: "10px 12px",
                border: `1.5px solid ${selectedOrderId === o.id ? "var(--primary)" : "var(--border)"}`,
                borderRadius: 8,
                cursor: "pointer",
                background: selectedOrderId === o.id ? "var(--primary-tint)" : "var(--surface)",
              }}
            >
              <input
                type="radio"
                name="order"
                value={o.id}
                checked={selectedOrderId === o.id}
                onChange={() => setSelectedOrderId(o.id)}
                style={{ marginTop: 2 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{o.orderNumber}</div>
                <div style={{ fontSize: 12, color: "var(--mu)", marginTop: 2 }}>{o.customerName}</div>
                <div style={{ fontSize: 11, color: "var(--mu)", marginTop: 1 }}>{o.address}</div>
                <div style={{ marginTop: 4, display: "flex", gap: 6, alignItems: "center" }}>
                  <Badge label={o.priority} tone={priorityTone(o.priority)} />
                  <span style={{ fontSize: 11, color: "var(--mu)" }}>
                    waiting {o.waitingMinutes} min · {o.items} item{o.items === 1 ? "" : "s"} · ₹{o.total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </label>
          ))}
        </div>
      )}
    </Dialog>
  );
}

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
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: liveData } = useRidersLive(tab === "Live deliveries");
  const { data: dirData } = useRidersDirectory(tab === "Rider directory");
  const { data: stats } = useRidersStats();
  const { data: performanceData } = useRidersPerformance(tab === "Performance");
  const { data: earningsData } = useRidersEarnings(tab === "Earnings");
  const { data: incidentsData } = useRidersIncidents(tab === "Incidents");
  const gpsPositions = useLiveRiderPositions(tab === "Live GPS");

  const liveRiders = liveData ?? [];
  const directory = dirData ?? [];
  const performanceRows = performanceData ?? [];
  const earningsRows = earningsData ?? [];
  const incidentRows = incidentsData ?? [];

  const { can } = usePermission();
  const canAssign = can("riders", "assign") || can("deliveries", "assign") || can("orders", "assign");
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
                  {canAssign && (
                    <button
                      type="button"
                      className={styles.actionBtn}
                      disabled={!selected.appRider || selected.currentOrder !== "—"}
                      title={!selected.appRider
                        ? "Legacy dispatch rider — not on the rider app"
                        : selected.currentOrder !== "—" ? `On delivery ${selected.currentOrder}` : undefined}
                      onClick={() => setAssignModalOpen(true)}
                    >
                      Assign order
                    </button>
                  )}
                  {OTHER_ACTIONS.map((a) => (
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

      {selected && (
        <AssignOrderModal
          open={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
          rider={selected}
        />
      )}
    </div>
  );
}
