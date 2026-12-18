import { api, apiOrigin } from "@/lib/apiClient";
import { shouldFetchNextPage } from "@/lib/pageInfo";
import type { CatalogProduct, AdminProductInput } from "@/types/catalog";
import type { CatalogService, BulkUploadResult, ProductsPage, FullProduct } from "./catalogService";

const API_BASE = apiOrigin();

type RawProduct = {
  _id?: string;
  id?: string;
  sku?: string;
  name?: string;
  price?: number;
  mrp?: number;
  quantity?: string;
  size?: string;
  status?: string | { label?: string; tone?: string };
  isActive?: boolean;
  brand?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  cardImageUrl?: string;
  images?: string[];
  stockQuantity?: number;
  barcode?: string;
  upcEan?: string;
  aisle?: string;
  rack?: string;
  shelf?: string;
  bin?: string;
  pickLocation?: { aisle?: string; rack?: string; shelf?: string; bin?: string };
};

function normalizeProduct(raw: RawProduct): CatalogProduct {
  const statusStr = typeof raw.status === "string" ? raw.status.toLowerCase() : "";
  let label = "Active";
  let tone: "green" | "amber" | "grey" = "green";
  if (statusStr === "draft") { label = "Draft"; tone = "amber"; }
  else if (statusStr === "inactive" || raw.isActive === false) { label = "Inactive"; tone = "grey"; }
  else if (typeof raw.status === "object" && raw.status?.label) {
    label = raw.status.label;
    tone = (raw.status.tone as "green" | "amber" | "grey") ?? "green";
  }

  const img = raw.imageUrl || (raw.images?.[0]) || raw.cardImageUrl || raw.thumbnailUrl || "";

  return {
    _id: raw._id ?? raw.id ?? "",
    sku: raw.sku ?? "",
    name: raw.name ?? "",
    category: raw.brand || "—",
    unit: raw.quantity || raw.size || "—",
    mrp: raw.mrp != null ? `₹${raw.mrp}` : "—",
    selling: raw.price != null ? `₹${raw.price}` : "—",
    storesLive: raw.stockQuantity != null ? String(raw.stockQuantity) : "—",
    status: { label, tone },
    imageUrl: img,
    barcode: (raw.barcode || raw.upcEan || "").trim(),
    aisle: raw.aisle || raw.pickLocation?.aisle || "",
    rack: raw.rack || raw.pickLocation?.rack || "",
    shelf: raw.shelf || raw.pickLocation?.shelf || "",
    bin: raw.bin || raw.pickLocation?.bin || "",
  };
}

export function buildProductPublishRequest(productId: string, published: boolean) {
  return {
    method: "PUT" as const,
    path: `/api/v1/admin/products/${productId}`,
    body: { status: published ? "active" : "draft" },
  };
}

export const realCatalogService: CatalogService = {
  async listProducts(): Promise<CatalogProduct[]> {
    const all: CatalogProduct[] = [];
    let page = 1;
    for (;;) {
      const { data, pagination } = await api.getPaged<RawProduct[]>("/api/v1/admin/products", { page, limit: 100 });
      const raw = Array.isArray(data) ? data : [];
      all.push(...raw.map(normalizeProduct));
      if (!shouldFetchNextPage(page, raw.length, pagination)) break;
      page += 1;
    }
    return all;
  },

  async listProductsPaged({ page, limit, q, warehouseId }): Promise<ProductsPage> {
    const url = new URL(`${API_BASE}/api/v1/admin/products`);
    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", String(limit));
    if (q) url.searchParams.set("q", q);
    if (warehouseId) url.searchParams.set("warehouseId", warehouseId);
    const res = await fetch(url.toString(), {
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 401) {
        if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
          window.location.href = "/login";
        }
        throw new Error("Authentication required. Please login.");
      }
      const err = await res.json().catch(() => ({})) as { message?: string };
      throw new Error(err.message ?? "Failed to load products");
    }
    const json = await res.json().catch(() => ({})) as { data?: RawProduct[]; meta?: { total: number; totalPages: number; page: number } };
    const raw = json.data ?? [];
    return {
      products: raw.map(normalizeProduct),
      total: json.meta?.total ?? raw.length,
      totalPages: json.meta?.totalPages ?? 1,
      page: json.meta?.page ?? page,
    };
  },

  async getProduct(id: string): Promise<FullProduct> {
    const res = await api.get<{ data: FullProduct } | FullProduct>(`/api/v1/admin/products/${id}`);
    return (res as { data: FullProduct }).data ?? (res as FullProduct);
  },

  async setPublished(productId: string, published: boolean): Promise<CatalogProduct> {
    const request = buildProductPublishRequest(productId, published);
    const res = await api.put<RawProduct | { data?: RawProduct }>(request.path, request.body);
    const raw = (res as { data?: RawProduct }).data ?? (res as RawProduct);
    return normalizeProduct(raw);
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
    const res = await fetch(`${API_BASE}/api/v1/admin/products/bulk-upload`, {
      method: "POST",
      credentials: "include",
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as { message?: string }).message ?? "Upload failed");
    return (data as { data: BulkUploadResult }).data;
  },
};
