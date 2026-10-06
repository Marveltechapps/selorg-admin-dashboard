import { api } from "@/lib/apiClient";
import type { Order, OrderItem, OrderActionId, OrderLogEntry, OrderStatus, PaymentStatus, SlaStatus } from "@/types/order";
import type { Tone } from "@/types/common";
import type { OrderService, PlaceOrderInput } from "./orderService";

interface RawOrderItem {
  productId?: string;
  productName?: string;
  quantity?: number;
  price?: number | string;
  variantSize?: string;
  [key: string]: unknown;
}

interface RawOrder {
  // selorg-service (camelCase / unified order)
  _id?: string;
  orderNumber?: string;
  userId?: string;
  paymentStatus?: string;
  paymentMethodDisplay?: string;
  paymentMethod?: { methodType?: string; type?: string; displayLabel?: string };
  totalBill?: number;
  storeId?: string;
  deliveryAddress?: { address?: string; line1?: string; line2?: string; city?: string; state?: string; pincode?: string; landmark?: string };
  // selorg-backend-v1.2 (snake_case / darkstore order)
  order_id?: string;
  id?: string;
  customer_name?: string;
  customer_phone?: string;
  delivery_address?: string;
  store_id?: string;
  payment_status?: string;
  payment_method?: string;
  sla_status?: string;
  total_bill?: number;
  pickerAssignment?: { pickerName?: string };
  rider_name?: string;
  refundStatus?: string;
  refundAmount?: number;
  cancellationReason?: string;
  assignee?: { name?: string };
  pickingData?: { missingItems?: { productId?: string }[]; startTime?: string };
  // shared
  status?: string;
  createdAt?: string;
  items?: RawOrderItem[];
  timeline?: { status: string; timestamp: string }[];
  [key: string]: unknown;
}

const SCANNED_ITEM_STATUSES = new Set(["picked", "substituted", "delivered"]);

function normalizeItem(raw: RawOrderItem, missingIds: Set<string>, pickingDone: boolean): OrderItem {
  const qty = raw.quantity ?? 0;
  const id = raw.productId ?? "";
  const missing = missingIds.has(id) ? 1 : 0;
  const scanned = pickingDone || SCANNED_ITEM_STATUSES.has(String(raw.itemStatus ?? ""));
  return {
    name: raw.productName ?? "",
    sku: id,
    qty,
    picked: scanned ? qty - missing : 0,
    missing,
    price: `₹${raw.price ?? 0}`,
    substitution: "",
  };
}

function toOrderStatus(raw: string): OrderStatus {
  const map: Record<string, OrderStatus> = {
    // selorg-service statuses
    PENDING: "Picking",
    CONFIRMED: "Picking",
    "GETTING-PACKED": "Packing",
    "ON-THE-WAY": "Out for delivery",
    ARRIVED: "Out for delivery",
    // selorg-backend-v1.2 / darkstore statuses
    ASSIGNED: "Picking",
    PICKING: "Picking",
    PICKED: "Packing",
    PACKED: "Ready",
    READY: "Ready",
    READY_FOR_DISPATCH: "Ready",
    OUT_FOR_DELIVERY: "Out for delivery",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    EXCEPTION: "Exception",
    NEW: "Picking",
  };
  return map[raw?.toUpperCase()] ?? "Picking";
}

function toPaymentStatus(paymentStatus?: string, paymentMethod?: string): PaymentStatus {
  if (paymentStatus === "paid") return "Paid";
  if (paymentStatus === "failed") return "Failed";
  if (paymentMethod === "cash" || paymentStatus === "cod_pending") return "COD";
  return "Pending";
}

function toTone(slaStatus?: string): Tone {
  if (slaStatus === "safe") return "green";
  if (slaStatus === "critical") return "red";
  return "amber";
}

function toSlaStatus(raw?: string): SlaStatus {
  if (raw === "safe") return "On track";
  if (raw === "critical") return "Breached";
  return "At risk";
}

function toStage(apiStatus?: string): number {
  const map: Record<string, number> = {
    // selorg-service statuses
    PENDING: 0,
    CONFIRMED: 1,
    "GETTING-PACKED": 2,
    "ON-THE-WAY": 8,
    ARRIVED: 9,
    DELIVERED: 10,
    CANCELLED: 0,
    // darkstore / legacy statuses
    ASSIGNED: 1,
    PICKING: 2,
    PICKED: 3,
    PACKED: 5,
    READY: 6,
    READY_FOR_DISPATCH: 6,
    OUT_FOR_DELIVERY: 9,
    NEW: 0,
  };
  return map[(apiStatus ?? "").toUpperCase()] ?? 0;
}

function formatTime(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
  } catch {
    return iso;
  }
}

function normalizeOrder(raw: RawOrder): Order {
  const missingIds = new Set<string>(
    (raw.pickingData?.missingItems ?? []).map((m) => m.productId ?? ""),
  );
  const pickingDone = toStage(raw.status) >= 5;
  const items = (raw.items ?? []).map((it) => normalizeItem(it as RawOrderItem, missingIds, pickingDone));

  // Support both selorg-service (camelCase) and old backend (snake_case)
  const orderId = (raw.order_id ?? raw.orderNumber ?? raw._id ?? raw.id ?? "") as string;
  const customerName = (raw.customer_name ?? "") as string;
  const customerPhone = (raw.customer_phone ?? "") as string;
  const storeId = (raw.store_id ?? raw.storeId ?? "") as string;
  const paymentStatus = (raw.payment_status ?? raw.paymentStatus ?? "") as string;
  const pm = raw.paymentMethod;
  const paymentMethodRaw = typeof raw.payment_method === "string"
    ? raw.payment_method
    : (pm?.methodType ?? pm?.type);
  const totalBill = (raw.total_bill ?? raw.totalBill ?? 0) as number;
  const deliveryAddress = typeof raw.delivery_address === "string"
    ? raw.delivery_address
    : raw.deliveryAddress
    ? ([raw.deliveryAddress.line1 ?? raw.deliveryAddress.address, raw.deliveryAddress.line2, raw.deliveryAddress.city, raw.deliveryAddress.state, raw.deliveryAddress.pincode].filter(Boolean).join(", "))
    : "";

  return {
    id: orderId,
    customer: customerName,
    phone: customerPhone,
    address: deliveryAddress,
    store: storeId,
    pickupStore: storeId || undefined,
    date: formatTime(raw.createdAt as string | undefined),
    createdAt: raw.createdAt,
    status: toOrderStatus(raw.status ?? ""),
    tone: toTone(raw.sla_status),
    payment: toPaymentStatus(paymentStatus, paymentMethodRaw),
    paymentLabel: pm?.displayLabel ?? (raw.paymentMethodDisplay as string | undefined) ?? undefined,
    picker: raw.pickerAssignment?.pickerName ?? raw.assignee?.name ?? "",
    rider: raw.rider_name ?? "",
    zone: "",
    value: `₹${totalBill}`,
    sla: toSlaStatus(raw.sla_status),
    exception: "",
    stage: toStage(raw.status),
    rawStatus: raw.status ?? "",
    refundLine: raw.refundStatus && raw.refundStatus !== "none"
      ? `Refund ₹${raw.refundAmount ?? 0} · ${raw.refundStatus}`
      : undefined,
    cancelLine: (raw.status ?? "").toLowerCase() === "cancelled" ? (raw.cancellationReason || "No reason recorded") : undefined,
    items,
    scans: [],
  };
}

const REFUND_REASON_CODES: Record<string, string> = {
  "Missing item": "item_not_available",
  "Damaged item": "item_damaged",
  "Quality issue": "quality_issue",
  "Late delivery": "late_delivery",
  "Order cancelled": "customer_cancelled",
};

function refundMethodFor(label?: string): "wallet" | "original_payment" {
  return /wallet/i.test(label ?? "") ? "wallet" : "original_payment";
}

function amountOf(value: string): number {
  return Number(String(value).replace(/[^\d.]/g, ""));
}

export const realOrderService: OrderService = {
  async list(date?: string): Promise<Order[]> {
    const collected: RawOrder[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const params = new URLSearchParams();
      if (date) params.set("date", date);
      params.set("limit", "200");
      params.set("page", String(page));
      const res = await api.get<{ data?: RawOrder[]; list?: RawOrder[]; orders?: RawOrder[]; pagination?: { totalPages?: number } } | RawOrder[]>(
        `/api/v1/admin/orders?${params.toString()}`,
      );
      const raw = Array.isArray(res) ? res : (res.data ?? res.list ?? res.orders ?? []);
      collected.push(...raw);
      totalPages = Array.isArray(res) ? 1 : (res.pagination?.totalPages ?? 1);
      page += 1;
    } while (page <= totalPages && page <= 10);
    return collected.map(normalizeOrder);
  },

  async get(id: string): Promise<Order | undefined> {
    const res = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`).catch(() => undefined);
    if (!res) return undefined;
    const raw = (res as { data?: RawOrder }).data ?? (res as RawOrder);
    return normalizeOrder(raw);
  },

  async getLog(id: string): Promise<OrderLogEntry[]> {
    type RawLog = { status?: string; timestamp?: string; note?: string; actor?: string; name?: string; time?: string; who?: string; id?: string };
    const res = await api
      .get<{ data?: RawLog[]; list?: RawLog[]; logs?: RawLog[] } | RawLog[]>(
        `/api/v1/admin/orders/${id}/logs`,
      )
      .catch(() => [] as RawLog[]);
    const raw: RawLog[] = Array.isArray(res) ? res : (res.data ?? res.list ?? res.logs ?? []);
    return raw.map((e, i): OrderLogEntry => ({
      id: e.id ?? String(i),
      name: e.name ?? e.status ?? "",
      time: e.time ?? (e.timestamp ? new Date(e.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }) : ""),
      who: e.who ?? e.actor ?? "system",
      note: e.note,
    }));
  },

  async advanceStage(id: string, currentRawStatus?: string): Promise<Order> {
    const SEQUENCE = ["pending", "confirmed", "getting-packed", "on-the-way", "arrived", "delivered"] as const;
    const currentStatus = (currentRawStatus ?? "pending").toLowerCase();
    const idx = SEQUENCE.indexOf(currentStatus as (typeof SEQUENCE)[number]);
    const nextStatus = idx >= 0 && idx < SEQUENCE.length - 1 ? SEQUENCE[idx + 1] : "delivered";
    await api.put<unknown>(`/api/v1/admin/orders/${id}/update-status`, { status: nextStatus });
    const updated = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`);
    const updatedRaw = (updated as { data?: RawOrder }).data ?? (updated as RawOrder);
    return normalizeOrder(updatedRaw);
  },

  async applyAction(id: string, action: OrderActionId, values: Record<string, string>): Promise<Order> {
    const isObjectId = (value?: string) => Boolean(value && /^[a-f\d]{24}$/i.test(value));
    if (action === "Cancel order") {
      const before = await this.get(id);
      const note = [values.reason, values.note].filter(Boolean).join(" — ") || "Cancelled by admin";
      await api.put<unknown>(`/api/v1/admin/orders/${id}/update-status`, { status: "cancelled", note });
      if (values.refund && values.refund !== "No refund due" && before?.payment === "Paid") {
        await api.post(`/api/v1/admin/orders/${encodeURIComponent(id)}/refund`, {
          amount: amountOf(before.value),
          method: refundMethodFor(values.refund),
          reasonCode: "customer_cancelled",
          reasonText: values.reason || "Order cancelled",
          note: values.note,
        });
      }
    } else if (action === "Add internal note") {
      await api.post(`/api/v1/admin/orders/${id}/notes`, { note: values.note, visibility: values.visibility });
    } else if (action === "Reassign rider") {
      if (!isObjectId(values.rider)) throw new Error("Select a rider from the live directory.");
      await api.post(`/api/v1/admin/orders/${encodeURIComponent(id)}/assign-rider`, {
        riderId: values.rider,
        note: values.note || values.reason,
      });
    } else if (action === "Reassign picker") {
      if (!isObjectId(values.picker)) throw new Error("Select a picker from the live directory.");
      const current = await this.get(id);
      const storeId = current?.store;
      if (!storeId) throw new Error("This order has no store, so a picker cannot be assigned.");
      await api.post(`/api/v1/admin/darkstores/${encodeURIComponent(storeId)}/orders/${encodeURIComponent(id)}/assign`, {
        pickerId: values.picker,
        note: values.note || values.reason,
      });
    } else if (action === "Initiate refund") {
      const amount = amountOf(values.amount ?? "");
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter a refund amount greater than 0.");
      await api.post(`/api/v1/admin/orders/${encodeURIComponent(id)}/refund`, {
        amount,
        method: refundMethodFor(values.method),
        reasonCode: REFUND_REASON_CODES[values.reason ?? ""] ?? "other",
        reasonText: [values.scope, values.reason].filter(Boolean).join(" · "),
        note: values.note,
      });
    } else if (action === "Contact customer") {
      throw new Error("Customer messaging is not connected to a provider from this action.");
    } else {
      throw new Error(`${action} is not connected to a backend operation.`);
    }
    const res = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`);
    const raw = (res as { data?: RawOrder }).data ?? (res as RawOrder);
    return normalizeOrder(raw);
  },

  async placeOnBehalf(input: PlaceOrderInput): Promise<Order> {
    const raw = await api.post<RawOrder>("/api/v1/admin/orders", input);
    return normalizeOrder(raw);
  },
};
