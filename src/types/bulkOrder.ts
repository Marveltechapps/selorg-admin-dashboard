export type BulkOrderStatus =
  | "Pending"
  | "Processing"
  | "Ready for Delivery"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type BulkPaymentStatus = "Paid" | "Pending" | "Partially paid" | "Refunded" | "Failed";

export const BULK_ORDER_STATUSES: BulkOrderStatus[] = [
  "Pending",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const BULK_PAYMENT_STATUSES: BulkPaymentStatus[] = ["Paid", "Pending", "Partially paid", "Refunded", "Failed"];

/** Lifecycle shown on the bulk order detail timeline, in order. */
export const BULK_ORDER_STAGES = [
  "Order Created",
  "Payment Confirmed",
  "Processing",
  "Picking",
  "Packed",
  "Ready for Delivery",
  "Rider Assigned",
  "Out for Delivery",
  "Delivered",
] as const;

export type BulkOrderStage = (typeof BULK_ORDER_STAGES)[number];

export interface BulkOrderItem {
  product: string;
  sku: string;
  qty: number;
  /** ₹ per unit */
  unitPrice: number;
}

export interface BulkOrderEvent {
  stage: string;
  /** ISO timestamp */
  at: string;
  by: string;
  note?: string;
}

export interface BulkOrder {
  id: string;
  business: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  store: string;
  /** ISO timestamps */
  orderDate: string;
  deliveryDate: string;
  slot: string;
  items: BulkOrderItem[];
  discount: number;
  deliveryCharge: number;
  /** e.g. 0.05 for 5% GST */
  taxRate: number;
  paymentStatus: BulkPaymentStatus;
  paymentMethod: string;
  status: BulkOrderStatus;
  /** Index into BULK_ORDER_STAGES — the last completed stage. */
  stage: number;
  picker?: string;
  rider?: string;
  history: BulkOrderEvent[];
  storeId?: string;
  /** Delivery day as YYYY-MM-DD (IST). */
  deliveryDay?: string;
  updatedAt?: string;
  /** Editable until picking starts. */
  canEdit?: boolean;
  /** Cancellable until the consignment leaves the store. */
  canCancel?: boolean;
  cancellationReason?: string;
  stockReserved?: boolean;
  /** Delivery batch carrying the order; edit and cancel are blocked while set. */
  batchId?: string;
  hold?: { reason: string; note: string; by: string; at: string };
}

export interface BulkOrderLineInput {
  sku: string;
  qty: number;
}

export interface CreateBulkOrderInput {
  business: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  storeId: string;
  /** YYYY-MM-DD */
  deliveryDate: string;
  slot: string;
  paymentMethod: string;
  items: BulkOrderLineInput[];
}

export type UpdateBulkOrderInput = Partial<Omit<CreateBulkOrderInput, "phone" | "storeId">> & { updatedAt: string };

export interface BulkOrderOptions {
  stores: Array<{ id: string; code: string; name: string }>;
  slots: string[];
  paymentMethods: string[];
}

export interface BulkProductOption {
  product: string;
  sku: string;
  unitPrice: number;
  gstRate: number;
  /** Units free to reserve at the chosen store; null when no store was given. */
  available: number | null;
}
