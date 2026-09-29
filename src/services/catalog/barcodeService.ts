import { api } from "@/lib/apiClient";

export interface ProductBarcodeItem {
  _id: string;
  sku: string;
  name: string;
  barcode: string;
  unit: string;
  mrp?: number;
  price?: number;
  status?: string;
  imageUrl?: string;
}

export const barcodeService = {
  async ensure(): Promise<{ updated: number; total: number }> {
    return api.post<{ updated: number; total: number }>("/api/v1/admin/products/barcodes/ensure");
  },

  async list(params?: { q?: string; warehouseId?: string }): Promise<ProductBarcodeItem[]> {
    const res = await api.get<ProductBarcodeItem[]>("/api/v1/admin/products/barcodes", {
      q: params?.q || undefined,
      warehouseId: params?.warehouseId || undefined,
    });
    return Array.isArray(res) ? res : [];
  },
};
