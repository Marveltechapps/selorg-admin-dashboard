import { MapPin, Phone, Store } from "lucide-react";
import type { Order, OrderActionId } from "@/types/order";
import { ORDER_ACTION_IDS } from "@/types/order";
import { Card } from "@/components/ui/Card";
import styles from "./OrderActionsPanel.module.css";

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
  const closed = order.status === "Cancelled" || order.status === "Delivered";
  const availableActions = ORDER_ACTION_IDS.filter((a) => {
    if (a === "Initiate refund") return canRefund;
    if (a === "Cancel order") return canCancel && !closed;
    if (a === "Add internal note") return canEdit;
    if (a === "Reassign picker" || a === "Reassign rider") return canAssign && !closed;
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
    </Card>
  );
}
