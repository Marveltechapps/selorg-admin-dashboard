import { api, getToken } from "@/lib/apiClient";

const API_BASE = import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333";

export interface WarehouseInventoryProduct {
  _id: string;
  name: string;
  sku: string;
  price?: number;
  mrp?: number;
  imageUrl?: string;
  status?: string;
}

export interface WarehouseInventoryItem {
  _id: string;
  warehouseId: string;
  productId: string;
  quantity: number;
  reservedQty: number;
  isAvailable: boolean;
  lowStockThreshold: number;
  product: WarehouseInventoryProduct | null;
  warehouse: { name: string; code: string } | null;
  updatedAt: string;
}

export interface WarehouseMasterSheetResult {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; ref: string; error: string }[];
  stocked?: number;
}

export interface AddWarehouseInventoryPayload {
  warehouseId: string;
  productId: string;
  quantity?: number;
  isAvailable?: boolean;
  lowStockThreshold?: number;
}

const BASE = "/api/v1/admin/store-warehouse/warehouse-inventory";

export const warehouseInventoryService = {
  async list(warehouseId?: string, limit = 1000): Promise<{ items: WarehouseInventoryItem[]; total: number }> {
    return api.get<{ items: WarehouseInventoryItem[]; total: number }>(BASE, { warehouseId, limit });
  },

  async importMasterSheet(warehouseId: string, file: File): Promise<WarehouseMasterSheetResult> {
    const form = new FormData();
    form.append("warehouseId", warehouseId);
    form.append("file", file);
    const token = getToken();
    const res = await fetch(`${API_BASE}${BASE}/mastersheet`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = (data as { message?: string }).message || "Master sheet upload failed";
      throw new Error(message);
    }
    return (data as { data: WarehouseMasterSheetResult }).data;
  },

  async add(payload: AddWarehouseInventoryPayload): Promise<WarehouseInventoryItem> {
    return api.post<WarehouseInventoryItem>(BASE, payload);
  },

  async update(id: string, patch: Partial<{ quantity: number; isAvailable: boolean; lowStockThreshold: number }>): Promise<WarehouseInventoryItem> {
    return api.put<WarehouseInventoryItem>(`${BASE}/${id}`, patch);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/${id}`);
  },
};
