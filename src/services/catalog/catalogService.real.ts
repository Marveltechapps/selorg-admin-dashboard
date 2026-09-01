import { api, getToken } from "@/lib/apiClient";
import type { CatalogProduct, AdminProductInput } from "@/types/catalog";
import type { CatalogService, BulkUploadResult } from "./catalogService";

const API_BASE = import.meta.env["VITE_API_URL"] || "";

export const realCatalogService: CatalogService = {
  async listProducts(): Promise<CatalogProduct[]> {
    const res = await api.get<{ list?: CatalogProduct[]; data?: CatalogProduct[] } | CatalogProduct[]>("/api/v1/admin/products");
    if (Array.isArray(res)) return res;
    const r = res as { list?: CatalogProduct[]; data?: CatalogProduct[] };
    return r.list ?? r.data ?? [];
  },

  async setPublished(sku: string, published: boolean): Promise<CatalogProduct> {
    const products = await api.get<CatalogProduct[]>("/api/v1/admin/products");
    const arr = Array.isArray(products) ? products : [];
    const found = arr.find((p) => p.sku === sku);
    if (!found) throw new Error(`Product ${sku} not found`);
    return api.put<CatalogProduct>(`/api/v1/admin/products/${(found as { _id?: string; id?: string })._id ?? (found as { id?: string }).id ?? sku}`, {
      status: published ? "active" : "draft",
    });
  },

  async createProduct(input: AdminProductInput): Promise<CatalogProduct> {
    return api.post<CatalogProduct>("/api/v1/admin/products", input);
  },

  async updateProduct(id: string, input: Partial<AdminProductInput>): Promise<CatalogProduct> {
    return api.put<CatalogProduct>(`/api/v1/admin/products/${id}`, input);
  },

  async deleteProduct(id: string): Promise<void> {
    await api.delete(`/api/v1/admin/products/${id}`);
  },

  async bulkUpload(file: File): Promise<BulkUploadResult> {
    const form = new FormData();
    form.append("file", file);
    const token = getToken();
    const res = await fetch(`${API_BASE}/api/v1/admin/products/bulk-upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as { message?: string }).message ?? "Upload failed");
    return (data as { data: BulkUploadResult }).data;
  },
};
