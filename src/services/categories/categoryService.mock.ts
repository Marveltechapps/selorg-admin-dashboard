import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_CATEGORIES } from "@/services/categories/seed";
import type { Category } from "@/types/category";
import type { CategoryService } from "@/services/categories/categoryService";

const table = createMockTable<Category>("selorg.categories", SEED_CATEGORIES);

export const mockCategoryService: CategoryService = {
  async list() {
    await mockDelay();
    return table.all();
  },
  async setStatus(id, status) {
    await mockDelay(220);
    let updated: Category | undefined;
    table.update((rows) =>
      rows.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, status };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Category ${id} not found`);
    return updated;
  },
};
