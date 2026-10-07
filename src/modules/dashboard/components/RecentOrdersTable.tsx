import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useOrders, useOrderAction } from "@/modules/orders/hooks/useOrders";
import { OrderActionDialog } from "@/modules/orders/components/OrderActionDialog";
import { useStores } from "@/modules/darkstore/hooks/useStores";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { Order } from "@/types/order";
import styles from "./RecentOrdersTable.module.css";

const LIMIT = 8;

type RowAction = { kind: "Reassign rider" | "Cancel order"; order: Order };

const isClosed = (o: Order) => o.status === "Cancelled" || o.status === "Delivered";

function newestFirst(a: Order, b: Order) {
  return (b.createdAt ? Date.parse(b.createdAt) : 0) - (a.createdAt ? Date.parse(a.createdAt) : 0);
}

export function RecentOrdersTable() {
  const navigate = useNavigate();
  const { data: orders, isLoading, isError } = useOrders();
  const orderAction = useOrderAction();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [pending, setPending] = useState<RowAction | null>(null);

  const canAssign = can("orders", "assign");
  const canCancel = can("orders", "edit") && can("orders", "cancel");
  const rows = useMemo(() => [...(orders ?? [])].sort(newestFirst).slice(0, LIMIT), [orders]);
  const { data: stores } = useStores();
  const storeNames = useMemo(() => new Map((stores ?? []).map((s) => [s.id, s.store])), [stores]);

  function submit(values: Record<string, string>) {
    if (!pending) return;
    const { kind, order } = pending;
    orderAction.mutate(
      { orderId: order.id, action: kind, values },
      {
        onSuccess: () => {
          pushToast(kind === "Cancel order" ? `${order.id} cancelled` : `Rider assigned to ${order.id}`, "success");
          setPending(null);
        },
        onError: (err) =>
          pushToast(`Couldn't ${kind === "Cancel order" ? "cancel" : "assign a rider to"} ${order.id}: ${err instanceof Error ? err.message : "unknown error"}`, "error"),
      },
    );
  }

  return (
    <Card className={styles.card}>
      <div className={styles.titleRow}>
        <div className={styles.title}>Recent orders</div>
        <Button size="sm" variant="ghost" onClick={() => navigate("/orders")}>
          View all orders
        </Button>
      </div>
      {isLoading ? (
        <div className={styles.empty}>Loading orders…</div>
      ) : isError ? (
        <div className={styles.empty}>Couldn't load today's orders.</div>
      ) : rows.length === 0 ? (
        <div className={styles.empty}>No orders today yet</div>
      ) : (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Store</th>
                <th>Rider</th>
                <th>Value</th>
                <th>Status</th>
                {(canAssign || canCancel) && <th aria-label="Actions" />}
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className={styles.row} onClick={() => navigate(`/orders/${o.id}`)}>
                  <td className={styles.mono}>{o.id}</td>
                  <td>
                    <div className={styles.strong}>{o.customer || "—"}</div>
                    <div className={styles.sub}>{o.phone || ""}</div>
                  </td>
                  <td className={styles.muted}>{storeNames.get(o.store) ?? (o.store || "—")}</td>
                  <td className={`${o.rider ? styles.strong : styles.muted} ${styles.nowrap}`}>{o.rider || "Not assigned"}</td>
                  <td className={styles.mono}>{o.value}</td>
                  <td>
                    <Badge label={o.status} tone={o.tone} />
                  </td>
                  {(canAssign || canCancel) && (
                    <td className={styles.actions} onClick={(e) => e.stopPropagation()}>
                      {!isClosed(o) && canAssign && (
                        <Button size="sm" variant="secondary" onClick={() => setPending({ kind: "Reassign rider", order: o })}>
                          {o.rider ? "Reassign rider" : "Assign rider"}
                        </Button>
                      )}
                      {!isClosed(o) && canCancel && (
                        <Button size="sm" variant="ghost" onClick={() => setPending({ kind: "Cancel order", order: o })}>
                          Cancel order
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OrderActionDialog
        action={pending?.kind ?? null}
        title={
          pending
            ? pending.kind === "Cancel order"
              ? `Cancel ${pending.order.id}?`
              : `${pending.order.rider ? "Reassign" : "Assign"} rider · ${pending.order.id}`
            : undefined
        }
        onClose={() => setPending(null)}
        onSubmit={submit}
        isSubmitting={orderAction.isPending}
        orderId={pending?.order.id}
      />
    </Card>
  );
}
