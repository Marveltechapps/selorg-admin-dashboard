import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_HOME_SECTIONS } from "@/services/cms/homeSectionSeed";
import type { HomeSection } from "@/types/homeSection";
import type { HomeSectionService } from "@/services/cms/homeSectionService";

const table = createMockTable<HomeSection>("selorg.cms.home-sections", SEED_HOME_SECTIONS, 2);

export const mockHomeSectionService: HomeSectionService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async setEnabled(id, enabled) {
    await mockDelay(200);
    let updated: HomeSection | undefined;
    table.update((rows) =>
      rows.map((s) => {
        if (s.id !== id) return s;
        updated = { ...s, status: enabled ? { label: "Enabled", tone: "green" } : { label: "Disabled", tone: "grey" } };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Section ${id} not found`);
    return updated;
  },

  async move(id, direction) {
    await mockDelay(220);
    const all = table.all();
    const target = all.find((s) => s.id === id);
    if (!target) throw new MockApiError(`Section ${id} not found`);
    const siblings = all.filter((s) => s.surface === target.surface).sort((a, b) => a.order - b.order);
    const idx = siblings.findIndex((s) => s.id === id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= siblings.length) return all;
    const neighbor = siblings[swapIdx]!;
    const targetOrder = target.order;
    table.update((rows) =>
      rows.map((s) => {
        if (s.id === target.id) return { ...s, order: neighbor.order };
        if (s.id === neighbor.id) return { ...s, order: targetOrder };
        return s;
      })
    );
    return table.all();
  },
};
