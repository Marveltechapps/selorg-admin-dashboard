import { MapPin, Phone, Store } from "lucide-react";
import type { Order, OrderActionId } from "@/types/order";
import { ORDER_ACTION_IDS, ORDER_STAGES } from "@/types/order";
import { Card } from "@/components/ui/Card";
import styles from "./OrderActionsPanel.module.css";

/** Who performs each stage, for the "Live activity" feed — matches the design's per-stage actor
 * pattern (System / Customer app / Picker / HSD device / Packer / Rider). */
function actorForStage(stage: string, order: Order): string {
  if (stage === "Placed") return "Customer app";
  if (stage === "Confirmed") return "Payment gateway";
  if (stage === "Picking started" || stage === "Picking completed") return `Picker · ${order.picker}`;
  if (stage === "HSD verified") return "HSD-04";
  if (stage === "Packed") return `Packer · ${order.picker}`;
  if (stage === "Picked up" || stage === "Out for delivery" || stage === "Delivered") return `Rider · ${order.rider}`;
  return "System";
}

/** Synthesizes a plausible timestamp per completed stage, counting forward from the order's
 * placed time — the mock order model doesn't track a real per-stage timestamp. */
function timeForStage(placedTime: string, stageIndex: number): string {
  const match = /(\d{1,2}):(\d{2})/.exec(placedTime);
  if (!match) return placedTime;
  const hours = Number(match[1]);
  const minutes = Number(match[2]) + stageIndex * 2;
  const totalMinutes = hours * 60 + minutes;
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function OrderActionsPanel({
  order,
  onAction,
  canEdit,
  canAssign,
  canCancel,
  canRefund,
}: {
  order: Order;
  onAction: (action: OrderActionId) => void;
  canEdit: boolean;
  canAssign: boolean;
  canCancel: boolean;
  canRefund: boolean;
}) {
  const availableActions = ORDER_ACTION_IDS.filter((a) => {
    if (a === "Initiate refund") return canRefund;
    if (a === "Cancel order") return canCancel;
    if (a === "Add internal note") return canEdit;
    if (a === "Reassign picker" || a === "Reassign rider") return canAssign;
    return true;
  });

  return (
    <Card className={styles.card}>
      <div className={styles.customerSection}>
        <div className={styles.customerName}>{order.customer || "—"}</div>
        <div className={styles.customerMeta}>
          <Phone size={10} strokeWidth={2} />
          {order.phone || "No phone"}
        </div>
        {order.address && (
          <div className={styles.customerMeta}>
            <MapPin size={10} strokeWidth={2} />
            {order.address}
          </div>
        )}
        {order.pickupStore && (
          <div className={styles.customerMeta}>
            <Store size={10} strokeWidth={2} />
            <span className={styles.pickupLabel}>Pickup store:</span>
            {order.pickupStore}
          </div>
        )}
      </div>

      <div className={styles.title}>Act on this order</div>
      <div className={styles.actions}>
        {availableActions.map((a) => (
          <button key={a} type="button" className={styles.actionBtn} onClick={() => onAction(a)}>
            {a}
          </button>
        ))}
      </div>

      <div className={styles.divider} />

      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <span>Payment</span>
          <span className={styles.summaryValue}>{order.paymentLabel ?? order.payment}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>SLA</span>
          <span className={styles.summaryValue}>{order.sla}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Zone</span>
          <span className={styles.summaryValue}>{order.zone}</span>
        </div>
        <div className={styles.summaryTotal}>
          <span>Total</span>
          <span className={styles.summaryTotalValue}>{order.value}</span>
        </div>
      </div>

      {order.refundLine ? <div className={styles.refundBanner}>{order.refundLine}</div> : null}
      {order.cancelLine ? <div className={styles.cancelBanner}>Cancelled — {order.cancelLine}</div> : null}

      <div className={styles.liveActivityTitle}>Live activity</div>
      <div className={styles.liveActivityList}>
        {(() => {
          const safeStage = Number.isFinite(order.stage) ? Math.max(0, Math.min(order.stage, ORDER_STAGES.length - 1)) : 0;
          return ORDER_STAGES.slice(0, safeStage + 1)
            .map((stageName, i) => ({ stageName, time: timeForStage(order.date, i), actor: actorForStage(stageName, order) }))
            .reverse()
            .map((entry) => (
              <div key={entry.stageName} className={styles.liveActivityRow}>
                <span className={styles.liveActivityDot} />
                <div>
                  <div className={styles.liveActivityStage}>{entry.stageName}</div>
                  <div className={styles.liveActivityMeta}>
                    {entry.time} · {entry.actor}
                  </div>
                </div>
              </div>
            ));
        })()}
      </div>
    </Card>
  );
}
