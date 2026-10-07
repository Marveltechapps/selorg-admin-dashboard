import type {
  BulkOrder,
  BulkOrderOptions,
  BulkOrderStatus,
  BulkPaymentStatus,
  BulkProductOption,
  CreateBulkOrderInput,
  UpdateBulkOrderInput,
} from "@/types/bulkOrder";

/** Implemented by `bulkOrderService.real.ts` against `/api/v1/admin/bulk-orders`. */
export interface BulkOrderService {
  list(): Promise<BulkOrder[]>;
  options(): Promise<BulkOrderOptions>;
  products(storeId?: string): Promise<BulkProductOption[]>;
  create(input: CreateBulkOrderInput, by: string): Promise<BulkOrder>;
  update(id: string, input: UpdateBulkOrderInput, by: string): Promise<BulkOrder>;
  cancel(id: string, reason: string, by: string): Promise<BulkOrder>;
  setStatus(id: string, status: BulkOrderStatus, by: string, note?: string): Promise<BulkOrder>;
  setPaymentStatus(id: string, paymentStatus: BulkPaymentStatus, by: string): Promise<BulkOrder>;
  assignPicker(id: string, picker: string, by: string): Promise<BulkOrder>;
  assignRider(id: string, rider: string, by: string): Promise<BulkOrder>;
}

export function bulkOrderTotals(o: BulkOrder) {
  const subtotal = o.items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0);
  const taxable = Math.max(subtotal - o.discount, 0);
  const tax = Math.round(taxable * o.taxRate);
  return {
    subtotal,
    discount: o.discount,
    delivery: o.deliveryCharge,
    tax,
    total: taxable + tax + o.deliveryCharge,
    quantity: o.items.reduce((sum, it) => sum + it.qty, 0),
  };
}
