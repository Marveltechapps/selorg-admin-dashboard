import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_CATALOG_PRODUCTS } from "@/services/catalog/catalogSeed";
import type { CatalogProduct } from "@/types/catalog";
import type { CatalogService } from "@/services/catalog/catalogService";

const table = createMockTable<CatalogProduct>("selorg.catalog.products", SEED_CATALOG_PRODUCTS);

export const mockCatalogService: CatalogService = {
  async listProducts() {
    await mockDelay();
    return table.all();
  },

  async setPublished(sku, published) {
    await mockDelay(200);
    let updated: CatalogProduct | undefined;
    table.update((rows) =>
      rows.map((p) => {
        if (p.sku !== sku) return p;
        updated = {
          ...p,
          status: published ? { label: "Active", tone: "green" } : { label: "Draft", tone: "grey" },
        };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Product ${sku} not found`);
    return updated;
  },
};
