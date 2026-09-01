import { api } from "@/lib/apiClient";
import type { Order, OrderActionId, OrderLogEntry } from "@/types/order";
import type { OrderService, PlaceOrderInput } from "./orderService";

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
    // Admin order view via warehouse orders endpoint
    const res = await api.get<{ list?: Order[]; orders?: Order[] } | Order[]>("/api/v1/warehouse/orders");
    if (Array.isArray(res)) return res;
    const r = res as { list?: Order[]; orders?: Order[] };
    return r.list ?? r.orders ?? [];
  },

  async get(id: string): Promise<Order | undefined> {
    return api.get<Order>(`/api/v1/darkstore/orders/${id}`).catch(() => undefined);
  },

  async getLog(id: string): Promise<OrderLogEntry[]> {
    const res = await api.get<{ list?: OrderLogEntry[]; logs?: OrderLogEntry[] } | OrderLogEntry[]>(
      `/api/v1/darkstore/orders/${id}/action-logs`,
    );
    if (Array.isArray(res)) return res;
    const r = res as { list?: OrderLogEntry[]; logs?: OrderLogEntry[] };
    return r.list ?? r.logs ?? [];
  },

  async advanceStage(id: string): Promise<Order> {
    const STATUS_SEQUENCE = ["pending", "confirmed", "getting-packed", "on-the-way", "arrived", "delivered"] as const;
    const current = await api.get<Order>(`/api/v1/darkstore/orders/${id}`).catch(() => null);
    const currentStatus = current?.status ?? "confirmed";
    const idx = STATUS_SEQUENCE.indexOf(currentStatus as (typeof STATUS_SEQUENCE)[number]);
    const nextStatus = idx >= 0 && idx < STATUS_SEQUENCE.length - 1 ? STATUS_SEQUENCE[idx + 1] : "delivered";
    return api.put<Order>(`/api/v1/customer/orders/${id}/update-status`, { status: nextStatus });
  },

  async applyAction(id: string, action: OrderActionId, values: Record<string, string>): Promise<Order> {
    const route = ACTION_ROUTE[action] ?? "cancel";
    const isPost = route === "call-customer" || route === "cancel";
    if (isPost) {
      return api.post<Order>(`/api/v1/darkstore/orders/${id}/${route}`, values);
    }
    return api.patch<Order>(`/api/v1/darkstore/orders/${id}/${route}`, values);
  },

  async placeOnBehalf(input: PlaceOrderInput): Promise<Order> {
    return api.post<Order>("/api/v1/admin/orders", input);
  },
};
