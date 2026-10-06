import { api } from "@/lib/apiClient";
import type { WDTransferRequest, WDTransferLog } from "@/types/warehouse";

const WH_BASE = "/api/v1/warehouse/darkstore-requests";
const DS_BASE = "/api/v1/darkstore/transfer-requests";

export interface WDTransferService {
  // Warehouse side
  listIncoming(params?: { status?: string }): Promise<WDTransferRequest[]>;
  getById(id: string): Promise<WDTransferRequest>;
  fetchLogs(id: string, side: "warehouse" | "darkstore", storeId?: string): Promise<WDTransferLog[]>;
  accept(id: string, items?: Array<{ sku: string; approved_qty: number }>, note?: string): Promise<WDTransferRequest>;
  reject(id: string, reason: string): Promise<WDTransferRequest>;
  pack(id: string, items?: Array<{ sku: string; packed_qty: number }>): Promise<WDTransferRequest>;
  dispatch(id: string, details?: { driver_name?: string; driver_phone?: string; vehicle_no?: string; notes?: string }): Promise<WDTransferRequest>;

  // Darkstore side
  createRequest(payload: {
    warehouse_id: string;
    items: Array<{ product_id?: string; product_name?: string; sku: string; requested_qty: number }>;
    notes?: string;
    storeId?: string;
  }): Promise<WDTransferRequest>;
  listMyRequests(storeId: string, params?: { status?: string }): Promise<WDTransferRequest[]>;
  update(id: string, storeId: string, patch: {
    items?: Array<{ product_id?: string; product_name?: string; sku: string; requested_qty: number }>;
    notes?: string;
  }): Promise<WDTransferRequest>;
  cancel(id: string, storeId: string, reason: string): Promise<WDTransferRequest>;
  receive(id: string, storeId: string, items?: Array<{ sku: string; received_qty: number }>): Promise<WDTransferRequest>;
}

function toArray(res: unknown): WDTransferRequest[] {
  if (Array.isArray(res)) return res as WDTransferRequest[];
  const r = res as Record<string, unknown>;
  if (Array.isArray(r?.data)) return r.data as WDTransferRequest[];
  if (Array.isArray(r?.items)) return r.items as WDTransferRequest[];
  return [];
}

function toOne(res: unknown): WDTransferRequest {
  if (res && typeof res === "object" && "transfer_id" in (res as object)) return res as WDTransferRequest;
  const r = res as Record<string, unknown>;
  return (r?.data ?? res) as WDTransferRequest;
}

function toLogs(res: unknown): WDTransferLog[] {
  if (Array.isArray(res)) return res as WDTransferLog[];
  const r = res as Record<string, unknown>;
  if (Array.isArray(r?.data)) return r.data as WDTransferLog[];
  return [];
}

export const wdTransferService: WDTransferService = {
  async listIncoming(params) {
    const res = await api.get<unknown>(WH_BASE, params);
    return toArray(res);
  },

  async getById(id) {
    const res = await api.get<unknown>(`${WH_BASE}/${id}`);
    return toOne(res);
  },

  async fetchLogs(id, side, storeId) {
    const base = side === "warehouse" ? WH_BASE : DS_BASE;
    const qs = storeId ? `?storeId=${storeId}` : "";
    const res = await api.get<unknown>(`${base}/${id}/logs${qs}`);
    return toLogs(res);
  },

  async accept(id, items, note) {
    const res = await api.post<unknown>(`${WH_BASE}/${id}/accept`, { items, note: note || undefined });
    return toOne(res);
  },

  async reject(id, reason) {
    const res = await api.post<unknown>(`${WH_BASE}/${id}/reject`, { reason });
    return toOne(res);
  },

  async pack(id, items) {
    const res = await api.post<unknown>(`${WH_BASE}/${id}/pack`, { items });
    return toOne(res);
  },

  async dispatch(id, details) {
    const res = await api.post<unknown>(`${WH_BASE}/${id}/dispatch`, details ?? {});
    return toOne(res);
  },

  async createRequest({ warehouse_id, items, notes, storeId }) {
    const res = await api.post<unknown>(
      `${DS_BASE}${storeId ? `?storeId=${storeId}` : ""}`,
      { warehouse_id, items, notes },
    );
    return toOne(res);
  },

  async listMyRequests(storeId, params) {
    const res = await api.get<unknown>(`${DS_BASE}?storeId=${storeId}`, params);
    return toArray(res);
  },

  async update(id, storeId, patch) {
    const res = await api.patch<unknown>(`${DS_BASE}/${id}?storeId=${storeId}`, patch);
    return toOne(res);
  },

  async cancel(id, storeId, reason) {
    const res = await api.post<unknown>(`${DS_BASE}/${id}/cancel?storeId=${storeId}`, { reason });
    return toOne(res);
  },

  async receive(id, storeId, items) {
    const res = await api.post<unknown>(`${DS_BASE}/${id}/receive?storeId=${storeId}`, { items });
    return toOne(res);
  },
};
