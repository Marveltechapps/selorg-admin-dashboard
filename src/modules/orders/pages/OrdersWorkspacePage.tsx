import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Download, Plus } from "lucide-react";
import { api } from "@/lib/apiClient";
import { neutralizeFormula } from "@/lib/tableExport";
import { useOrder, useOrders, useOrderLog, useAdvanceStage, useOrderAction, usePlaceOrder } from "@/modules/orders/hooks/useOrders";
import { PlaceOrderModal } from "@/modules/orders/components/PlaceOrderModal";
import type { PlaceOrderInput } from "@/services/orders/orderService";
import { OrderQueueList } from "@/modules/orders/components/OrderQueueList";
import { OrderStageStepper } from "@/modules/orders/components/OrderStageStepper";
import { FulfilmentChain } from "@/modules/orders/components/FulfilmentChain";
import { OrderItemsTable } from "@/modules/orders/components/OrderItemsTable";
import { OrderActionsPanel } from "@/modules/orders/components/OrderActionsPanel";
import { OrderActionDialog } from "@/modules/orders/components/OrderActionDialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import { ORDER_STAGES, type Order, type OrderActionId } from "@/types/order";
import styles from "./OrdersWorkspacePage.module.css";

const FILTERS = ["All", "Picking", "Packing", "Ready", "Out for delivery", "Delivered", "Cancelled", "System auto-cancel", "Exception"] as const;

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

const CSV_COLUMNS = [
  "Order",
  "Customer",
  "Phone",
  "Address",
  "Store",
  "Date",
  "Status",
  "Stage",
  "Payment",
  "Picker",
  "Rider",
  "Zone",
  "Value",
  "SLA",
  "Exception",
  "Items",
] as const;

/** Spreadsheet apps execute cells starting with = + - @ as formulas. */
function csvCell(value: string | number): string {
  return `"${neutralizeFormula(String(value)).replace(/"/g, '""')}"`;
}

type DeliveryReview = {
  id: string;
  orderNumber: string;
  riderName: string;
  hubKey: string;
  deliveredAt: string | null;
  reason: string;
  payout: number;
  address: string;
};

function DeliveryReviewQueue() {
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [items, setItems] = useState<DeliveryReview[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const canEdit = can("orders", "edit");

  useEffect(() => {
    let cancelled = false;
    api
      .get<DeliveryReview[]>("/api/v1/admin/orders/delivery-reviews")
      .then((rows) => {
        if (!cancelled) setItems(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!items.length) return null;

  async function decide(id: string, decision: "approve" | "reject") {
    setBusyId(id);
    try {
      await api.post(`/api/v1/admin/orders/${id}/delivery-review`, { decision });
      setItems((current) => current.filter((item) => item.id !== id));
      pushToast(
        decision === "approve" ? "Delivery approved and payout released" : "Delivery rejected and payout reversed",
        "success",
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Couldn't update the review", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className={styles.reviewCard} aria-label="Deliveries waiting for review">
      <div className={styles.reviewTitle}>Deliveries waiting for review</div>
      <p className={styles.reviewMeta}>
        These drops were outside 200 m, or had no map pin. The payout stays on hold until you approve or reject it.
      </p>
      {items.map((item) => (
        <div key={item.id} className={styles.reviewRow}>
          <div className={styles.reviewMain}>
            <strong>{item.orderNumber}</strong>
            {" · "}
            {item.riderName}
            {item.hubKey ? ` · ${item.hubKey}` : ""}
            {item.payout ? ` · ₹${item.payout}` : ""}
            <div className={styles.reviewMeta}>{item.reason}</div>
          </div>
          {canEdit ? (
            <>
              <Button size="sm" variant="primary" disabled={busyId === item.id} onClick={() => void decide(item.id, "approve")}>
                Approve
              </Button>
              <Button size="sm" variant="danger" disabled={busyId === item.id} onClick={() => void decide(item.id, "reject")}>
                Reject
              </Button>
            </>
          ) : null}
        </div>
      ))}
    </section>
  );
}

function ordersCsv(orders: Order[]): string {
  const body = orders.map((order) => [
    order.id,
    order.customer,
    order.phone,
    order.address,
    order.store,
    order.date,
    order.status,
    order.status === "Cancelled" ? "Cancelled" : (ORDER_STAGES[order.stage] ?? order.status),
    order.paymentLabel || order.payment,
    order.picker,
    order.rider,
    order.zone,
    order.value,
    order.sla,
    order.exception,
    order.items.map((item) => `${item.name} x ${item.qty}`).join("; "),
  ]);
  return [CSV_COLUMNS, ...body].map((line) => line.map(csvCell).join(",")).join("\n");
}

function downloadOrdersCsv(orders: Order[]) {
  const stamp = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const blob = new Blob([`\uFEFF${ordersCsv(orders)}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `orders-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function OrdersWorkspacePage() {
  const { orderId: routeOrderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [date, setDate] = useState("");
  const { data: orders, isLoading, isError, refetch } = useOrders(date);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");
  const [activeAction, setActiveAction] = useState<OrderActionId | null>(null);
  const advanceStage = useAdvanceStage();
  const orderAction = useOrderAction();
  const placeOrder = usePlaceOrder();
  const [placeOrderOpen, setPlaceOrderOpen] = useState(false);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const filtered = useMemo(() => {
    if (!orders) return [];
    const q = query.toLowerCase();
    return orders.filter((o) => {
      if (filter === "System auto-cancel") {
        const line = String(o.cancelLine || "");
        if (o.status !== "Cancelled") return false;
        if (!/SYSTEM|AUTO_CANCELLED_/i.test(line)) return false;
      } else if (filter !== "All" && o.status !== filter) {
        return false;
      }
      if (!q) return true;
      return (o.id + o.customer + o.store + o.rider).toLowerCase().includes(q);
    });
  }, [orders, filter, query]);

  const routeOrderExists = routeOrderId ? orders?.some((o) => o.id === routeOrderId) : false;
  const linked = useOrder(routeOrderId, Boolean(orders) && !routeOrderExists);
  const linkedOrder = !routeOrderExists && routeOrderId ? linked.data : undefined;
  const selectedId = (routeOrderExists ? routeOrderId : undefined) ?? linkedOrder?.id ?? filtered[0]?.id ?? orders?.[0]?.id;
  const selectedOrder = orders?.find((o) => o.id === selectedId) ?? (linkedOrder?.id === selectedId ? linkedOrder : undefined);
  const { data: log } = useOrderLog(selectedOrder?.id);

  if (isLoading) return <CardSkeleton />;
  if (isError || !orders) {
    return <ErrorState message="Couldn't load orders." onRetry={() => refetch()} />;
  }

  function selectOrder(id: string) {
    navigate(`/orders/${id}`);
  }

  function handleActionSubmit(values: Record<string, string>) {
    if (!activeAction || !selectedOrder) return;
    orderAction.mutate(
      { orderId: selectedOrder.id, action: activeAction, values },
      {
        onSuccess: () => {
          pushToast(`${activeAction} applied to ${selectedOrder.id}`, "success");
          setActiveAction(null);
        },
        onError: (err) =>
          pushToast(`Couldn't apply ${activeAction}: ${err instanceof Error ? err.message : "unknown error"}`, "error"),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={styles.filterChip}
            data-active={f === filter}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
        <div className={styles.spacer} />
        <input
          type="date"
          className={styles.dateInput}
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Filter by date"
          title="Leave empty to show all orders"
        />
        <input
          className={styles.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Order, customer, store, rider"
          aria-label="Search orders"
        />
        {can("orders", "create") ? (
          <Button size="sm" variant="primary" onClick={() => setPlaceOrderOpen(true)}>
            <Plus size={13} /> Place order
          </Button>
        ) : null}
        {can("orders", "export") ? (
          <Button
            size="sm"
            onClick={() => {
              if (filtered.length === 0) {
                pushToast("Nothing to export for this view", "info");
                return;
              }
              downloadOrdersCsv(filtered);
              pushToast(`Exported ${filtered.length} order${filtered.length === 1 ? "" : "s"}`, "success");
            }}
          >
            <Download size={13} /> Export
          </Button>
        ) : null}
      </div>

      <DeliveryReviewQueue />

      {filtered.length === 0 ? (
        <EmptyState title="No orders match this filter" description="Try a different status or clear the search." />
      ) : (
        <div className={styles.board}>
          <OrderQueueList orders={filtered} selectedId={selectedOrder?.id} onSelect={selectOrder} />

          {!selectedOrder ? (
            <div className={styles.center}>
              <EmptyState title="Select an order" description="Pick an order from the queue to see its detail." />
            </div>
          ) : (
            <>
              <div className={styles.center}>
                <OrderStageStepper
                  orderId={selectedOrder.id}
                  customer={selectedOrder.customer}
                  store={selectedOrder.store}
                  date={selectedOrder.date}
                  stage={selectedOrder.stage}
                  rawStatus={selectedOrder.rawStatus}
                  onAdvance={() =>
                    advanceStage.mutate(
                      { orderId: selectedOrder.id, rawStatus: selectedOrder.rawStatus },
                      {
                        onSuccess: (order) => pushToast(`${order.id} moved to ${order.rawStatus}`, "success"),
                        onError: (err) =>
                          pushToast(`Couldn't advance the order stage: ${err instanceof Error ? err.message : "unknown error"}`, "error"),
                      },
                    )
                  }
                  isAdvancing={advanceStage.isPending}
                  canAdvance={can("orders", "edit")}
                />
                <FulfilmentChain order={selectedOrder} />
                <OrderItemsTable order={selectedOrder} />
                {log && log.length > 0 ? (
                  <div className={styles.activityCard}>
                    <div className={styles.activityTitle}>Activity</div>
                    {log.map((entry) => (
                      <div key={entry.id} className={styles.activityRow}>
                        <span className={styles.activityTime}>{entry.time}</span>
                        <span className={styles.activityName}>{entry.name}</span>
                        <span className={styles.activityWho}>{entry.who}</span>
                        {entry.note ? <span className={styles.activityNote}>{entry.note}</span> : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <OrderActionsPanel
                order={selectedOrder}
                onAction={setActiveAction}
                canEdit={can("orders", "edit")}
                canAssign={can("orders", "assign")}
                canCancel={can("orders", "edit") && can("orders", "cancel")}
                canRefund={can("orders", "refund")}
              />
            </>
          )}
        </div>
      )}

      <OrderActionDialog
        action={activeAction}
        onClose={() => setActiveAction(null)}
        onSubmit={handleActionSubmit}
        isSubmitting={orderAction.isPending}
        orderId={selectedOrder?.id}
      />

      <PlaceOrderModal
        open={placeOrderOpen}
        onOpenChange={setPlaceOrderOpen}
        isLoading={placeOrder.isPending}
        onSubmit={(input: PlaceOrderInput) => {
          placeOrder.mutate(input, {
            onSuccess: (order) => {
              pushToast(`Order placed — ${order.id}`, "success");
              setPlaceOrderOpen(false);
              if (order.id) navigate(`/orders/${order.id}`);
            },
            onError: (e) => pushToast((e as Error).message, "error"),
          });
        }}
      />
    </div>
  );
}
