import { api } from "@/lib/apiClient";
import type {
  BulkOrder,
  BulkOrderOptions,
  BulkOrderStatus,
  BulkPaymentStatus,
  BulkProductOption,
  CreateBulkOrderInput,
  UpdateBulkOrderInput,
} from "@/types/bulkOrder";
import type { BulkOrderService } from "./bulkOrderService";

interface ListBody {
  items: BulkOrder[];
}

const BASE = "/api/v1/admin/bulk-orders";
const one = (id: string) => `${BASE}/${encodeURIComponent(id)}`;

export const realBulkOrderService: BulkOrderService = {
  async list() {
    const data = await api.get<ListBody>(BASE, { page: 1, pageSize: 200 });
    return data.items ?? [];
  },

  async options() {
    return api.get<BulkOrderOptions>(`${BASE}/options`);
  },

  async products(storeId) {
    return api.get<BulkProductOption[]>(`${BASE}/products`, storeId ? { storeId } : undefined);
  },

  async create(input: CreateBulkOrderInput) {
    return api.post<BulkOrder>(BASE, {
      ...input,
      email: input.email || "",
      items: input.items.map((item) => ({ sku: item.sku, qty: item.qty })),
    });
  },

  async update(id, input: UpdateBulkOrderInput) {
    return api.patch<BulkOrder>(one(id), input);
  },

  async cancel(id, reason) {
    return api.post<BulkOrder>(`${one(id)}/cancel`, { reason });
  },

  async setStatus(id, status: BulkOrderStatus, _by, note) {
    return api.post<BulkOrder>(`${one(id)}/status`, { status, note });
  },

  async setPaymentStatus(id, paymentStatus: BulkPaymentStatus) {
    return api.post<BulkOrder>(`${one(id)}/payment-status`, { paymentStatus });
  },

  async assignPicker(id, picker) {
    return api.post<BulkOrder>(`${one(id)}/assign-picker`, { pickerId: picker });
  },

  async assignRider(id, rider) {
    return api.post<BulkOrder>(`${one(id)}/assign-rider`, { riderId: rider });
  },
};
