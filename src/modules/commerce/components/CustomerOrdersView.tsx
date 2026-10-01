import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";
import { api } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import type { KpiStat, Tone } from "@/types/common";
import type { Customer } from "@/types/commerce";
import styles from "../pages/CustomersPage.module.css";

export interface CustomerOrderItem {
  name: string;
  variant?: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber?: string;
  status?: string;
  paymentStatus?: string;
  totalBill?: number;
  itemTotal?: number;
  deliveryFee?: number;
  discount?: number;
  createdAt?: string;
  deliveredAt?: string;
  deliveryMode?: string;
  deliverySlotLabel?: string;
  paymentMethod?: string;
  deliveryAddress?: string;
  items?: CustomerOrderItem[];
}

const STATUS_FILTERS = ["All", "Active", "Delivered", "Cancelled"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const STATUS_TONE: Record<string, Tone> = {
  delivered: "green",
  cancelled: "red",
  pending: "amber",
  confirmed: "blue",
  "getting-packed": "blue",
  "on-the-way": "blue",
  arrived: "blue",
};

const PAYMENT_TONE: Record<string, Tone> = {
  paid: "green",
  cod_pending: "amber",
  pending: "amber",
  failed: "red",
};

function humanize(value?: string): string {
  if (!value) return "—";
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(value?: string): string {
  return value ? new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";
}

function matchesFilter(order: CustomerOrder, filter: StatusFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Delivered") return order.status === "delivered";
  if (filter === "Cancelled") return order.status === "cancelled";
  return order.status !== "delivered" && order.status !== "cancelled";
}

export function CustomerOrdersView({ customer, onBack }: { customer: Customer; onBack: () => void }) {
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: ["customer-orders", customer.id],
    queryFn: async () => {
      const res = await api.get<CustomerOrder[]>(`/api/v1/admin/customers/${customer.id}/orders`);
      return Array.isArray(res) ? res : [];
    },
  });

  const all = orders.data ?? [];
  const visible = useMemo(() => all.filter((o) => matchesFilter(o, filter)), [all, filter]);

  const kpis: KpiStat[] = useMemo(() => {
    const delivered = all.filter((o) => o.status === "delivered");
    const spend = delivered.reduce((sum, o) => sum + (o.totalBill ?? 0), 0);
    const active = all.filter((o) => matchesFilter(o, "Active")).length;
    const cancelled = all.filter((o) => o.status === "cancelled").length;
    return [
      { label: "Orders", value: all.length.toLocaleString("en-IN") },
      { label: "Delivered spend", value: formatRupees(spend) },
      { label: "Active", value: active.toLocaleString("en-IN"), color: active > 0 ? "var(--blue-tx)" : undefined },
      { label: "Cancelled", value: cancelled.toLocaleString("en-IN"), color: cancelled > 0 ? "var(--red-tx)" : undefined },
    ];
  }, [all]);

  return (
    <div className={styles.wrap}>
      <Card className={styles.detailStrip}>
        <div className={styles.detailHeader}>
          <div className={styles.ordersHeaderLeft}>
            <Button size="sm" variant="ghost" onClick={onBack} aria-label="Back to customer">
              <ArrowLeft size={14} /> Back
            </Button>
            <div>
              <div className={styles.detailTitle}>{customer.name} · Orders</div>
              <div className={styles.publicId}>{customer.uniqueId || "—"}</div>
              <div className={styles.detailMeta}>{customer.phone}</div>
            </div>
          </div>
          <Badge label={customer.status.label} tone={customer.status.tone} />
        </div>
      </Card>

      {orders.isLoading ? <CardSkeleton /> : null}
      {orders.isError ? (
        <ErrorState message={(orders.error as Error).message} onRetry={() => orders.refetch()} />
      ) : null}

      {orders.isSuccess ? (
        <>
          <KpiStrip kpis={kpis} moduleId="customers" />

          <div className={styles.tabs}>
            {STATUS_FILTERS.map((f) => (
              <button key={f} type="button" className={styles.tabChip} data-active={f === filter} onClick={() => setFilter(f)}>
                {f} ({all.filter((o) => matchesFilter(o, f)).length})
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState title={all.length === 0 ? "This customer hasn't placed any orders yet." : `No ${filter.toLowerCase()} orders.`} />
          ) : (
            <Card className={styles.tableCard}>
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th />
                      <th>Order</th>
                      <th>Placed</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((o) => {
                      const expanded = expandedId === o.id;
                      const itemCount = (o.items ?? []).reduce((n, it) => n + it.quantity, 0);
                      return (
                        <Fragment key={o.id}>
                          <tr className={styles.orderRow} onClick={() => setExpandedId(expanded ? null : o.id)}>
                            <td>{expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</td>
                            <td className={styles.mono}>{o.orderNumber || o.id}</td>
                            <td>{formatDate(o.createdAt)}</td>
                            <td>{itemCount}</td>
                            <td className={styles.mono}>{formatRupees(o.totalBill ?? 0)}</td>
                            <td>
                              <Badge label={humanize(o.paymentStatus)} tone={PAYMENT_TONE[o.paymentStatus ?? ""] ?? "grey"} />
                            </td>
                            <td>
                              <Badge label={humanize(o.status)} tone={STATUS_TONE[o.status ?? ""] ?? "grey"} />
                            </td>
                          </tr>
                          {expanded ? (
                            <tr>
                              <td colSpan={7} className={styles.orderDetailCell}>
                                <OrderDetail order={o} />
                              </td>
                            </tr>
                          ) : null}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      ) : null}
    </div>
  );
}

function OrderDetail({ order }: { order: CustomerOrder }) {
  const items = order.items ?? [];
  return (
    <div className={styles.orderDetail}>
      <div className={styles.detailFields}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Payment method</span>
          <span className={styles.fieldValue}>{humanize(order.paymentMethod)}</span>
        </div>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Delivery</span>
          <span className={styles.fieldValue}>
            {humanize(order.deliveryMode)}
            {order.deliverySlotLabel ? ` · ${order.deliverySlotLabel}` : ""}
          </span>
        </div>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Delivered at</span>
          <span className={styles.fieldValue}>{formatDate(order.deliveredAt)}</span>
        </div>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Address</span>
          <span className={styles.fieldValue}>{order.deliveryAddress || "—"}</span>
        </div>
      </div>

      {items.length > 0 ? (
        <table className={styles.itemsTable}>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={`${it.name}-${i}`}>
                <td>
                  {it.name || "—"}
                  {it.variant ? <span className={styles.activityMeta}> · {it.variant}</span> : null}
                </td>
                <td>{it.quantity}</td>
                <td className={styles.mono}>{formatRupees(it.price)}</td>
                <td className={styles.mono}>{formatRupees(it.price * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>Item total</td>
              <td className={styles.mono}>{formatRupees(order.itemTotal ?? 0)}</td>
            </tr>
            <tr>
              <td colSpan={3}>Delivery fee</td>
              <td className={styles.mono}>{formatRupees(order.deliveryFee ?? 0)}</td>
            </tr>
            {order.discount ? (
              <tr>
                <td colSpan={3}>Discount</td>
                <td className={styles.mono}>−{formatRupees(order.discount)}</td>
              </tr>
            ) : null}
            <tr className={styles.itemsTotalRow}>
              <td colSpan={3}>Total bill</td>
              <td className={styles.mono}>{formatRupees(order.totalBill ?? 0)}</td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <div className={styles.activityMeta}>No line items recorded.</div>
      )}
    </div>
  );
}
