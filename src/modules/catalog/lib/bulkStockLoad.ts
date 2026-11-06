export type BulkStockMode = "add" | "set";
export type BulkStockStatus = "all" | "active" | "inactive" | "draft";

export interface BulkStockSelection {
  mode: BulkStockMode;
  quantity: number;
  allStores: boolean;
  storeIds: string[];
  allProducts: boolean;
  productIds: string[];
  allCategories: boolean;
  categoryIds: string[];
  status: BulkStockStatus;
  q: string;
  warehouseId?: string;
  saleableOnly: boolean;
}

export interface BulkStockLoadBody extends BulkStockSelection {
  idempotencyKey: string;
}

const PRESETS = [100, 200, 500, 1000] as const;
export const BULK_STOCK_PRESETS: readonly number[] = PRESETS;

export function parseBulkQuantity(raw: string): number | null {
  const text = raw.trim();
  if (!/^\d+$/.test(text)) return null;
  const qty = Number(text);
  if (!Number.isSafeInteger(qty) || qty < 1 || qty > 1_000_000) return null;
  return qty;
}

export function bulkStockSelectionError(input: BulkStockSelection): string | null {
  if (parseBulkQuantity(String(input.quantity)) == null) return "Enter a whole quantity of at least 1.";
  if (!input.allStores && input.storeIds.length === 0) return "Select at least one dark store, or choose all active dark stores.";
  if (!input.allProducts && input.productIds.length === 0) return "Select at least one product, or choose all products.";
  if (!input.allCategories && input.categoryIds.length === 0) return "Select at least one category, or choose all categories.";
  return null;
}

export function buildBulkStockLoadBody(input: BulkStockSelection, idempotencyKey: string): BulkStockLoadBody {
  return {
    mode: input.mode,
    quantity: input.quantity,
    allStores: input.allStores,
    storeIds: input.allStores ? [] : input.storeIds,
    allProducts: input.allProducts,
    productIds: input.allProducts ? [] : input.productIds,
    allCategories: input.allCategories,
    categoryIds: input.allCategories ? [] : input.categoryIds,
    status: input.status,
    q: input.q.trim(),
    warehouseId: input.warehouseId || undefined,
    saleableOnly: input.saleableOnly,
    idempotencyKey,
  };
}

export function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `bulk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
