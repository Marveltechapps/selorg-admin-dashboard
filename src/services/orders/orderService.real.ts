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
  paymentMethod?: { methodType?: string; displayLabel?: string };
  totalBill?: number;
  storeId?: string;
  deliveryAddress?: { line1?: string; line2?: string; city?: string; pincode?: string };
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
  assignee?: { name?: string };
  pickingData?: { missingItems?: { productId?: string }[]; startTime?: string };
  // shared
  status?: string;
  createdAt?: string;
  items?: RawOrderItem[];
  timeline?: { status: string; timestamp: string }[];
  [key: string]: unknown;
}

function normalizeItem(raw: RawOrderItem, missingIds: Set<string>): OrderItem {
  const qty = raw.quantity ?? 0;
  const id = raw.productId ?? "";
  const missing = missingIds.has(id) ? 1 : 0;
  return {
    name: raw.productName ?? "",
    sku: id,
    qty,
    picked: qty - missing,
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
  if (paymentMethod === "cash" || paymentStatus === "cod_pending") return "COD";
  return "COD";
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
    ASSIGNED: 1,
    PICKING: 2,
    PICKED: 3,
    PACKED: 5,
    READY: 6,
    READY_FOR_DISPATCH: 6,
    OUT_FOR_DELIVERY: 9,
    DELIVERED: 10,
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
  const items = (raw.items ?? []).map((it) => normalizeItem(it as RawOrderItem, missingIds));

  // Support both selorg-service (camelCase) and old backend (snake_case)
  const orderId = (raw.order_id ?? raw.orderNumber ?? raw._id ?? raw.id ?? "") as string;
  const customerName = (raw.customer_name ?? "") as string;
  const customerPhone = (raw.customer_phone ?? "") as string;
  const storeId = (raw.store_id ?? raw.storeId ?? "") as string;
  const paymentStatus = (raw.payment_status ?? raw.paymentStatus ?? "") as string;
  const paymentMethodRaw = typeof raw.payment_method === "string"
    ? raw.payment_method
    : (raw.paymentMethod as { methodType?: string } | undefined)?.methodType;
  const totalBill = (raw.total_bill ?? raw.totalBill ?? 0) as number;
  const deliveryAddress = typeof raw.delivery_address === "string"
    ? raw.delivery_address
    : raw.deliveryAddress
    ? [raw.deliveryAddress.line1, raw.deliveryAddress.city, raw.deliveryAddress.pincode].filter(Boolean).join(", ")
    : "";

  return {
    id: orderId,
    customer: customerName,
    phone: customerPhone,
    address: deliveryAddress,
    store: storeId,
    date: formatTime(raw.createdAt as string | undefined),
    status: toOrderStatus(raw.status ?? ""),
    tone: toTone(raw.sla_status),
    payment: toPaymentStatus(paymentStatus, paymentMethodRaw),
    picker: raw.pickerAssignment?.pickerName ?? raw.assignee?.name ?? "",
    rider: "",
    zone: "",
    value: `₹${totalBill}`,
    sla: toSlaStatus(raw.sla_status),
    exception: "",
    stage: toStage(raw.status),
    items,
    scans: [],
  };
}

const ACTION_ROUTE: Record<OrderActionId, string> = {
  "Reassign picker": "assign",
  "Reassign rider": "assign",
  "Contact customer": "call-customer",
  "Initiate refund": "cancel",
  "Add internal note": "cancel",
  "Cancel order": "cancel",
};

export const realOrderService: OrderService = {
  async list(): Promise<Order[]> {
    const res = await api.get<{ data?: RawOrder[]; list?: RawOrder[]; orders?: RawOrder[] } | RawOrder[]>("/api/v1/admin/orders");
    const raw = Array.isArray(res) ? res : (res.data ?? res.list ?? res.orders ?? []);
    return raw.map(normalizeOrder);
  },

  async get(id: string): Promise<Order | undefined> {
    const res = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`).catch(() => undefined);
    if (!res) return undefined;
    const raw = (res as { data?: RawOrder }).data ?? (res as RawOrder);
    return normalizeOrder(raw);
  },

  async getLog(id: string): Promise<OrderLogEntry[]> {
    const res = await api
      .get<{ list?: OrderLogEntry[]; logs?: OrderLogEntry[]; data?: OrderLogEntry[] } | OrderLogEntry[]>(
        `/api/v1/admin/orders/${id}/logs`,
      )
      .catch(() => [] as OrderLogEntry[]);
    if (Array.isArray(res)) return res;
    const r = res as { list?: OrderLogEntry[]; logs?: OrderLogEntry[]; data?: OrderLogEntry[] };
    return r.data ?? r.list ?? r.logs ?? [];
  },

  async advanceStage(id: string): Promise<Order> {
    const SEQUENCE = ["pending", "confirmed", "getting-packed", "on-the-way", "arrived", "delivered"] as const;
    const res = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`).catch(() => null);
    const raw = res ? ((res as { data?: RawOrder }).data ?? (res as RawOrder)) : null;
    const currentStatus = (raw?.status ?? "pending").toLowerCase();
    const idx = SEQUENCE.indexOf(currentStatus as (typeof SEQUENCE)[number]);
    const nextStatus = idx >= 0 && idx < SEQUENCE.length - 1 ? SEQUENCE[idx + 1] : "delivered";
    await api.put<unknown>(`/api/v1/customer/orders/${id}/update-status`, { status: nextStatus });
    const updated = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`);
    const updatedRaw = (updated as { data?: RawOrder }).data ?? (updated as RawOrder);
    return normalizeOrder(updatedRaw);
  },

  async applyAction(id: string, action: OrderActionId, values: Record<string, string>): Promise<Order> {
    if (action === "Cancel order") {
      await api.put<unknown>(`/api/v1/customer/orders/${id}/update-status`, { status: "cancelled", note: values.reason ?? values.note ?? "Cancelled by admin" });
    }
    // Other actions (reassign, contact, note) are informational — no dedicated endpoint yet
    const res = await api.get<{ data?: RawOrder } | RawOrder>(`/api/v1/admin/orders/${id}`);
    const raw = (res as { data?: RawOrder }).data ?? (res as RawOrder);
    return normalizeOrder(raw);
  },

  async placeOnBehalf(input: PlaceOrderInput): Promise<Order> {
    const raw = await api.post<RawOrder>("/api/v1/admin/orders", input);
    return normalizeOrder(raw);
  },
};
