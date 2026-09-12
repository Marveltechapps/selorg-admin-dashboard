import type { CatalogProduct, AdminProductInput } from "@/types/catalog";

export interface BulkUploadResult {
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; sku: string; error: string }[];
}

export interface ProductsPage {
  products: CatalogProduct[];
  total: number;
  totalPages: number;
  page: number;
}

export interface FullProduct {
  _id: string;
  sku: string;
  name: string;
  brand?: string;
  price?: number;
  mrp?: number;
  baseCost?: number;
  stockQuantity?: number;
  uom?: string;
  hsnCode?: string;
  taxPercent?: number;
  gstRate?: number;
  status?: string;
  categoryId?: string;
  subcategoryId?: string;
  description?: { about?: string } | string;
  imageUrl?: string;
  images?: string[];
}

export interface CatalogService {
  listProducts(): Promise<CatalogProduct[]>;
  listProductsPaged(params: { page: number; limit: number; q?: string; warehouseId?: string }): Promise<ProductsPage>;
  getProduct(id: string): Promise<FullProduct>;
  setPublished(sku: string, published: boolean): Promise<CatalogProduct>;
  createProduct(input: AdminProductInput): Promise<CatalogProduct>;
  updateProduct(id: string, input: Partial<AdminProductInput>): Promise<CatalogProduct>;
  deleteProduct(id: string): Promise<void>;
  bulkUpload(file: File): Promise<BulkUploadResult>;
}
