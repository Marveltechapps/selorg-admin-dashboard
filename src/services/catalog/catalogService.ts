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

export interface CatalogService {
  listProducts(): Promise<CatalogProduct[]>;
  listProductsPaged(params: { page: number; limit: number; q?: string }): Promise<ProductsPage>;
  setPublished(sku: string, published: boolean): Promise<CatalogProduct>;
  createProduct(input: AdminProductInput): Promise<CatalogProduct>;
  updateProduct(id: string, input: Partial<AdminProductInput>): Promise<CatalogProduct>;
  deleteProduct(id: string): Promise<void>;
  bulkUpload(file: File): Promise<BulkUploadResult>;
}
