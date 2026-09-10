import { useState, useMemo } from "react";
import { usePickingOrders, useReassignPicker } from "@/modules/darkstore/hooks/usePicking";
import { SEED_PICKER_PERFORMANCE, PICKER_ROSTER } from "@/services/darkstore/pickingSeed";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { PickingOrder } from "@/types/darkstore";
import type { KpiStat } from "@/types/common";
import styles from "./PickingQueuePage.module.css";

const TABS = ["Picking queue", "Packing", "Picker performance", "Exceptions"];

function progressColor(pct: number): string {
  if (pct === 100) return "var(--brand)";
  if (pct >= 50) return "var(--amber-tx)";
  return "var(--red-tx)";
}

function nextPicker(current: string): string {
  const idx = PICKER_ROSTER.indexOf(current);
  return PICKER_ROSTER[(idx + 1) % PICKER_ROSTER.length]!;
}

function ProgressCard({
  order,
  canAssign,
  onReassign,
  isPending,
}: {
  order: PickingOrder;
  canAssign: boolean;
  onReassign?: (id: string, picker: string) => void;
  isPending?: boolean;
}) {
  const pct = order.items > 0 ? Math.round((order.picked / order.items) * 100) : 0;
  return (
    <Card className={styles.progressCard}>
      <div className={styles.cardTop}>
        <span className={styles.orderId}>{order.id}</span>
        <Badge label={order.status.label} tone={order.status.tone} />
      </div>
      <div className={styles.cardMeta}>{order.store}</div>
      <div className={styles.cardMeta}>
        {order.picker !== "—" ? order.picker : "Unassigned"} · Started {order.started} · {order.elapsed} elapsed
      </div>

      <div className={styles.barRow}>
        <div className={styles.bar}>
          <div className={styles.barFill} style={{ width: `${pct}%`, background: progressColor(pct) }} />
        </div>
        <span className={styles.barLabel}>
          {order.picked} / {order.items}
        </span>
      </div>
      <div className={styles.remaining} data-done={order.items - order.picked <= 0}>
        {order.items - order.picked > 0
          ? `${order.items - order.picked} item(s) still to pick`
          : "All items picked"}
      </div>

      {canAssign && onReassign ? (
        <div className={styles.cardActions}>
          <Button
            size="sm"
            isLoading={isPending}
            onClick={() => onReassign(order.id, nextPicker(order.picker))}
          >
            Reassign picker
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

export function PickingQueuePage() {
  const { data: orders, isLoading, isError, refetch } = usePickingOrders();
  const reassign = useReassignPicker();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [tab, setTab] = useState(TABS[0] ?? "Picking queue");
  const [reassigningId, setReassigningId] = useState<string | undefined>(undefined);

  const kpis = useMemo((): KpiStat[] => {
    const all = orders ?? [];
    const pendingPicking = all.filter((o) => o.tab === "Picking queue").length;
    const pendingPacking = all.filter((o) => o.tab === "Packing").length;
    const ready = all.filter((o) => o.status.label === "Ready").length;
    return [
      { label: "Pending picking", value: String(pendingPicking) },
      { label: "Pending packing", value: String(pendingPacking) },
      { label: "Ready", value: String(ready) },
    ];
  }, [orders]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !orders) return <ErrorState message="Couldn't load the picking queue." onRetry={() => refetch()} />;

  const canAssign = can("picking", "assign");

  function handleReassign(id: string, picker: string) {
    setReassigningId(id);
    reassign.mutate(
      { id, picker },
      {
        onSuccess: () => {
          pushToast(`${id} reassigned to ${picker}`, "success");
          setReassigningId(undefined);
        },
        onError: () => setReassigningId(undefined),
      }
    );
  }

  const queueOrders = orders.filter((o) => o.tab === "Picking queue");
  const packingOrders = orders.filter((o) => o.tab === "Packing");
  const exceptionOrders = orders.filter((o) => o.tab === "Exceptions");

  return (
    <div className={styles.wrap}>
      <KpiStrip kpis={kpis} moduleId="picking" />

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
              <ProgressCard
                key={order.id}
                order={order}
                canAssign={canAssign}
                onReassign={handleReassign}
                isPending={reassign.isPending && reassigningId === order.id}
              />
            ))}
          </div>
        )
      ) : tab === "Packing" ? (
        packingOrders.length === 0 ? (
          <EmptyState title="Nothing in packing right now" />
        ) : (
          <div className={styles.cardGrid}>
            {packingOrders.map((order) => (
              <ProgressCard key={order.id} order={order} canAssign={false} />
            ))}
          </div>
        )
      ) : tab === "Picker performance" ? (
        <div className={styles.statGrid}>
          {SEED_PICKER_PERFORMANCE.map((p) => (
            <Card key={p.picker} className={styles.statCard}>
              <div className={styles.statTop}>
                <span className={styles.statName}>{p.picker}</span>
                <Badge label={p.status.label} tone={p.status.tone} />
              </div>
              <div className={styles.statMeta}>
                {p.store} · {p.shift}
              </div>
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
                <div className={styles.statCell}>
                  <span className={styles.statValue}>{p.avgTime}</span>
                  <span className={styles.statLabel}>Avg pick time</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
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
