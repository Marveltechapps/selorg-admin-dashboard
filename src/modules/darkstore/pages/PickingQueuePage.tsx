import { useState, useMemo } from "react";
import { usePickingOrders } from "@/modules/darkstore/hooks/usePicking";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import type { PickingOrder } from "@/types/darkstore";
import type { KpiStat } from "@/types/common";
import styles from "./PickingQueuePage.module.css";

const TABS = ["Picking queue", "Picked", "Picker performance", "Exceptions"];

function localDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function todayIso(): string {
  return localDay(new Date());
}

function progressColor(pct: number): string {
  if (pct === 100) return "var(--brand)";
  if (pct >= 50) return "var(--amber-tx)";
  return "var(--red-tx)";
}

function ProgressCard({ order }: { order: PickingOrder }) {
  const pct = order.items > 0 ? Math.round((order.picked / order.items) * 100) : 0;
  const remaining = order.items - order.picked;
  return (
    <Card className={styles.progressCard}>
      <div className={styles.cardTop}>
        <span className={styles.orderId}>{order.id}</span>
        <Badge label={order.status.label} tone={order.status.tone} />
      </div>
      <div className={styles.cardMeta}>{order.store}</div>
      <div className={styles.cardMeta}>
        {order.picker !== "—" ? order.picker : "Unassigned"}
        {order.stage === "Pending pick" ? "" : ` · Started ${order.started} · ${order.elapsed}`}
      </div>

      <div className={styles.barRow}>
        <div className={styles.bar}>
          <div className={styles.barFill} style={{ width: `${pct}%`, background: progressColor(pct) }} />
        </div>
        <span className={styles.barLabel}>
          {order.picked} / {order.items}
        </span>
      </div>
      <div className={styles.remaining} data-done={order.stage === "Picked" && remaining <= 0}>
        {order.stage === "Pending pick"
          ? "Waiting on the handheld"
          : order.stage === "Picked"
            ? remaining > 0
              ? `Completed ${remaining} item(s) short`
              : "All items picked"
            : `${remaining} item(s) still to pick`}
      </div>
    </Card>
  );
}

export function PickingQueuePage() {
  const [date, setDate] = useState(todayIso());
  const [storeFilter, setStoreFilter] = useState("All");
  const [pickerFilter, setPickerFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const { data: orders, isLoading, isError, refetch } = usePickingOrders(date);
  const [tab, setTab] = useState(TABS[0] ?? "Picking queue");

  const allOrders = orders ?? [];

  const stores = useMemo(() => ["All", ...Array.from(new Set(allOrders.map((o) => o.store))).sort()], [allOrders]);
  const pickers = useMemo(
    () => ["All", ...Array.from(new Set(allOrders.map((o) => o.picker).filter((p) => p !== "—"))).sort()],
    [allOrders],
  );
  const statuses = useMemo(
    () => ["All", ...Array.from(new Set(allOrders.map((o) => o.status.label))).sort()],
    [allOrders],
  );

  const filtered = useMemo(() => {
    return allOrders.filter((o) => {
      // Client-side date guard in case the API doesn't honour the date param
      if (o.createdAt && localDay(new Date(o.createdAt)) !== date) return false;
      if (storeFilter !== "All" && o.store !== storeFilter) return false;
      if (pickerFilter !== "All" && o.picker !== pickerFilter) return false;
      if (statusFilter !== "All" && o.status.label !== statusFilter) return false;
      return true;
    });
  }, [allOrders, date, storeFilter, pickerFilter, statusFilter]);

  const kpis = useMemo((): KpiStat[] => {
    const count = (stage: PickingOrder["stage"]) => String(filtered.filter((o) => o.stage === stage).length);
    return [
      { label: "Pending pick", value: count("Pending pick") },
      { label: "In picking", value: count("In picking") },
      { label: "Picked", value: count("Picked") },
    ];
  }, [filtered]);

  const pickerStats = useMemo(() => {
    const map = new Map<string, { store: string; orders: number; items: number; picked: number }>();
    for (const o of filtered) {
      if (o.picker === "—") continue;
      const prev = map.get(o.picker) ?? { store: o.store, orders: 0, items: 0, picked: 0 };
      map.set(o.picker, {
        store: prev.store,
        orders: prev.orders + 1,
        items: prev.items + o.items,
        picked: prev.picked + o.picked,
      });
    }
    return Array.from(map.entries())
      .map(([picker, s]) => ({
        picker,
        store: s.store,
        orders: s.orders,
        items: s.items,
        accuracy: s.items > 0 ? ((s.picked / s.items) * 100).toFixed(1) + "%" : "—",
      }))
      .sort((a, b) => b.orders - a.orders);
  }, [filtered]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !orders) return <ErrorState message="Couldn't load the picking queue." onRetry={() => refetch()} />;

  const queueOrders = filtered.filter((o) => o.tab === "Picking queue");
  const pickedOrders = filtered.filter((o) => o.tab === "Picked");
  const exceptionOrders = filtered.filter((o) => o.tab === "Exceptions");

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="picking" />

      <div className={styles.filterBar}>
        <input
          type="date"
          className={styles.dateInput}
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
        />
        <select className={styles.filterSelect} value={storeFilter} onChange={(e) => setStoreFilter(e.target.value)}>
          {stores.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select className={styles.filterSelect} value={pickerFilter} onChange={(e) => setPickerFilter(e.target.value)}>
          {pickers.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select className={styles.filterSelect} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {(storeFilter !== "All" || pickerFilter !== "All" || statusFilter !== "All" || date !== todayIso()) && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => {
              setDate(todayIso());
              setStoreFilter("All");
              setPickerFilter("All");
              setStatusFilter("All");
            }}
          >
            Clear
          </button>
        )}
      </div>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Picking queue" ? (
        queueOrders.length === 0 ? (
          <EmptyState title="Picking queue is clear" />
        ) : (
          <div className={styles.cardGrid}>
            {queueOrders.map((order) => (
              <ProgressCard key={order.id} order={order} />
            ))}
          </div>
        )
      ) : tab === "Picked" ? (
        pickedOrders.length === 0 ? (
          <EmptyState title="No picked orders yet" />
        ) : (
          <div className={styles.cardGrid}>
            {pickedOrders.map((order) => (
              <ProgressCard key={order.id} order={order} />
            ))}
          </div>
        )
      ) : tab === "Picker performance" ? (
        pickerStats.length === 0 ? (
          <EmptyState title="No picker activity" description="No orders found for the selected filters." />
        ) : (
          <div className={styles.statGrid}>
            {pickerStats.map((p) => (
              <Card key={p.picker} className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statName}>{p.picker}</span>
                </div>
                <div className={styles.statMeta}>{p.store}</div>
                <div className={styles.statRow}>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{p.orders}</span>
                    <span className={styles.statLabel}>Orders</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{p.items}</span>
                    <span className={styles.statLabel}>Items</span>
                  </div>
                  <div className={styles.statCell}>
                    <span className={styles.statValue}>{p.accuracy}</span>
                    <span className={styles.statLabel}>Accuracy</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : exceptionOrders.length === 0 ? (
        <EmptyState title="No exceptions" description="Nothing needs attention right now." />
      ) : (
        <div className={styles.alertList}>
          {exceptionOrders.map((order) => (
            <Card key={order.id} className={styles.alertRow}>
              <div className={styles.alertMain}>
                <span className={styles.orderId}>{order.id}</span>
                <span className={styles.cardMeta}>
                  {order.store} · {order.picker !== "—" ? order.picker : "Unassigned"}
                </span>
              </div>
              <div className={styles.alertEnd}>
                <span className={styles.cardMeta}>
                  {order.picked} / {order.items} picked · {order.elapsed}
                </span>
                <Badge label={order.status.label} tone={order.status.tone} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
