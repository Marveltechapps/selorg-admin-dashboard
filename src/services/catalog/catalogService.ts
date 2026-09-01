import type { CatalogProduct, AdminProductInput } from "@/types/catalog";

export interface BulkUploadResult {
  created: number;
  updated: number;
  errors: { row: number; sku: string; error: string }[];
}

export interface CatalogService {
  listProducts(): Promise<CatalogProduct[]>;
  setPublished(sku: string, published: boolean): Promise<CatalogProduct>;
  createProduct(input: AdminProductInput): Promise<CatalogProduct>;
  updateProduct(id: string, input: Partial<AdminProductInput>): Promise<CatalogProduct>;
  deleteProduct(id: string): Promise<void>;
  bulkUpload(file: File): Promise<BulkUploadResult>;
}
