import type { Badge } from "@/types/common";

/** A product in the `catalog` grid layout — "Products" tab (columns: SKU, Product, Category,
 * Unit, MRP, Selling, Stores live, Status from workspace/data/catalog.ts). Rendered as a
 * card grid rather than a table — the design's core differentiator for this route. */
export interface CatalogProduct {
  _id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  mrp: string;
  selling: string;
  storesLive: string;
  status: Badge;
  imageUrl?: string;
}

export interface WarehouseStockRow {
  warehouseId: string;
  quantity: number;
}

export interface AdminProductInput {
  sku: string;
  name: string;
  brand?: string;
  price: number;
  mrp: number;
  baseCost?: number;
  stock?: number;
  uom?: string;
  hsnCode?: string;
  taxPercent?: number;
  gstRate?: number;
  status?: "active" | "inactive" | "draft";
  categoryId?: string;
  subcategoryId?: string;
  description?: string;
  imageUrl?: string;
  images?: string[];
  warehouseStock?: WarehouseStockRow[];
}
