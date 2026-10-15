import { api, getToken } from "@/lib/apiClient";

const API_BASE = import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333";

export interface StoreInventoryProduct {
  _id: string;
  name: string;
  sku: string;
  price?: number;
  mrp?: number;
  imageUrl?: string;
  status?: string;
}

export interface StoreInventoryItem {
  _id: string;
  storeId: string;
  productId: string;
  quantity: number;
  reservedQty: number;
  isAvailable: boolean;
  lowStockThreshold: number;
  product: StoreInventoryProduct | null;
  store?: { name: string; code: string } | null;
  updatedAt: string;
}

export interface StoreMasterSheetResult {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; ref: string; error: string }[];
  stocked?: number;
}

export interface LiveStockStats {
  skus: number;
  available: number;
  reserved: number;
  outOfStock: number;
  lowStock: number;
}

export interface AddInventoryPayload {
  storeId: string;
  productId: string;
  quantity?: number;
  isAvailable?: boolean;
  lowStockThreshold?: number;
}

const BASE = "/api/v1/admin/store-warehouse/inventories";

export const darkStoreInventoryService = {
  async list(storeId?: string, q?: string): Promise<{ items: StoreInventoryItem[]; total: number }> {
    return api.get<{ items: StoreInventoryItem[]; total: number }>(BASE, {
      storeId: storeId || undefined,
      q: q || undefined,
      limit: 1000,
    });
  },

  /** On-hand, reserved, and stock that has actually moved. Master-sheet placeholders with zero quantity are left out. */
  async live(storeId?: string): Promise<{ items: StoreInventoryItem[]; total: number; live?: LiveStockStats }> {
    return api.get<{ items: StoreInventoryItem[]; total: number; live?: LiveStockStats }>(BASE, {
      storeId: storeId || undefined,
      live: true,
      limit: 1000,
    });
  },

  async summary(): Promise<{ counts: { storeId: string; count: number }[] }> {
    return api.get<{ counts: { storeId: string; count: number }[] }>(`${BASE}/summary`);
  },

  async importMasterSheet(storeId: string, file: File): Promise<StoreMasterSheetResult> {
    const form = new FormData();
    form.append("storeId", storeId);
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
    return (data as { data: StoreMasterSheetResult }).data;
  },

  async add(payload: AddInventoryPayload): Promise<StoreInventoryItem> {
    return api.post<StoreInventoryItem>(BASE, payload);
  },

  async update(id: string, patch: Partial<{ quantity: number; isAvailable: boolean; lowStockThreshold: number }>): Promise<StoreInventoryItem> {
    return api.put<StoreInventoryItem>(`${BASE}/${id}`, patch);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/${id}`);
  },
};
