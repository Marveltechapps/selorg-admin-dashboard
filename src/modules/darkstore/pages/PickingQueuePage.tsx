import { useState, useMemo } from "react";
import {
  useCompletePicking,
  useEligiblePickers,
  usePickingOrders,
  useStartPicking,
} from "@/modules/darkstore/hooks/usePicking";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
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

function errorText(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function StartPickingDialog({ order, onClose }: { order: PickingOrder | null; onClose: () => void }) {
  const [pickerId, setPickerId] = useState("");
  const { data: pickers, isLoading, isError } = useEligiblePickers(order?.id ?? null);
  const start = useStartPicking();
  const pushToast = useUiStore((s) => s.pushToast);

  const close = () => {
    setPickerId("");
    onClose();
  };

  const submit = async () => {
    if (!order) return;
    try {
      const res = await start.mutateAsync({ orderId: order.id, pickerId: pickerId || undefined });
      pushToast(`Picking started for ${order.id} by ${res.pickerName}.`, "success");
      close();
    } catch (error) {
      pushToast(errorText(error, "Could not start picking"), "error");
    }
  };

  return (
    <Dialog
      open={Boolean(order)}
      onOpenChange={(open) => !open && close()}
      title="Start picking"
      description={order ? `${order.id} · ${order.store} · ${order.items} item(s)` : undefined}
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button size="sm" variant="primary" isLoading={start.isPending} onClick={submit}>
            Start picking
          </Button>
        </>
      }
    >
      <label className={styles.dialogLabel} htmlFor="start-picker">
        Picker
      </label>
      <select
        id="start-picker"
        className={styles.filterSelect}
        value={pickerId}
        disabled={isLoading}
        onChange={(e) => setPickerId(e.target.value)}
      >
        <option value="">
          {order && order.picker !== "—" ? `Keep ${order.picker}` : "Picker on shift (automatic)"}
        </option>
        {(pickers ?? []).map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} · {p.onShift ? "on shift" : "off shift"} · {p.activeOrders} active
          </option>
        ))}
      </select>
      <p className={styles.dialogHint}>
        {isError
          ? "Couldn't load this store's pickers; the automatic choice still works."
          : "The picker's handheld moves the order to In picking and the customer sees it being packed."}
      </p>
    </Dialog>
  );
}

function ProgressCard({
  order,
  onStart,
  onComplete,
}: {
  order: PickingOrder;
  onStart?: (order: PickingOrder) => void;
  onComplete?: (order: PickingOrder) => void;
}) {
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
      {order.stage === "Pending pick" && onStart ? (
        <div className={styles.cardActions}>
          <Button size="sm" variant="primary" onClick={() => onStart(order)}>
            Start picking
          </Button>
        </div>
      ) : order.stage === "In picking" && onComplete ? (
        <div className={styles.cardActions}>
          <Button size="sm" variant="primary" onClick={() => onComplete(order)}>
            Complete picking
          </Button>
        </div>
      ) : null}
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
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [starting, setStarting] = useState<PickingOrder | null>(null);
  const [completing, setCompleting] = useState<PickingOrder | null>(null);
  const complete = useCompletePicking();
  const onStart = can("picking", "assign") ? setStarting : undefined;
  const onComplete = can("picking", "edit") ? setCompleting : undefined;

  const confirmComplete = async () => {
    if (!completing) return;
    try {
      const res = await complete.mutateAsync(completing.id);
      pushToast(
        res.linesMarkedPicked > 0
          ? `${completing.id} picked; ${res.linesMarkedPicked} open line(s) recorded as picked.`
          : `${completing.id} picked.`,
        "success",
      );
      setCompleting(null);
    } catch (error) {
      pushToast(errorText(error, "Could not complete picking"), "error");
    }
  };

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
              <ProgressCard key={order.id} order={order} onStart={onStart} onComplete={onComplete} />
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

      <StartPickingDialog order={starting} onClose={() => setStarting(null)} />
      <ConfirmDialog
        open={Boolean(completing)}
        onOpenChange={(open) => !open && setCompleting(null)}
        title="Complete picking"
        description={
          completing
            ? `${completing.id}: ${completing.picked} of ${completing.items} item(s) scanned. Any open lines are recorded as picked, stock is consumed and the order moves to Picked.`
            : undefined
        }
        confirmLabel="Complete picking"
        isLoading={complete.isPending}
        onConfirm={confirmComplete}
      />
    </div>
  );
}
