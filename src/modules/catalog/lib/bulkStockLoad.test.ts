import { buildBulkStockLoadBody, bulkStockSelectionError, parseBulkQuantity } from "./bulkStockLoad";

const selection = {
  mode: "set" as const,
  quantity: 200,
  allStores: false,
  storeIds: ["507f1f77bcf86cd799439011"],
  allProducts: false,
  productIds: ["507f1f77bcf86cd799439012"],
  allCategories: true,
  categoryIds: [] as string[],
  status: "active" as const,
  q: "",
  saleableOnly: true,
};

describe("bulk stock load request", () => {
  it("accepts dashboard presets and a custom quantity", () => {
    for (const qty of [100, 200, 500, 1000, 37]) {
      expect(parseBulkQuantity(String(qty))).toBe(qty);
    }
    expect(parseBulkQuantity("0")).toBeNull();
    expect(parseBulkQuantity("-5")).toBeNull();
    expect(parseBulkQuantity("1.5")).toBeNull();
  });

  it("drops ids that are not part of an all-scope selection", () => {
    const body = buildBulkStockLoadBody({ ...selection, allStores: true, allProducts: true }, "bulk-key-01");
    expect(body.storeIds).toEqual([]);
    expect(body.productIds).toEqual([]);
    expect(body.idempotencyKey).toBe("bulk-key-01");
    expect(body.quantity).toBe(200);
  });

  it("requires a store and a product when those scopes are narrowed", () => {
    expect(bulkStockSelectionError({ ...selection, storeIds: [] })).toMatch(/dark store/i);
    expect(bulkStockSelectionError({ ...selection, productIds: [] })).toMatch(/product/i);
    expect(bulkStockSelectionError(selection)).toBeNull();
  });
});
