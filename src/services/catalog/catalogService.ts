import type { CatalogProduct } from "@/types/catalog";

export interface CatalogService {
  listProducts(): Promise<CatalogProduct[]>;
  setPublished(sku: string, published: boolean): Promise<CatalogProduct>;
}
