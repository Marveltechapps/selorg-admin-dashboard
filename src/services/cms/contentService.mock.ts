import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_CONTENT_ITEMS } from "@/services/cms/seed";
import type { ContentItem } from "@/types/contentItem";
import type { ContentService } from "@/services/cms/contentService";

const table = createMockTable<ContentItem>("selorg.cms.content", SEED_CONTENT_ITEMS);

export const mockContentService: ContentService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async create(input) {
    await mockDelay(200);
    const item: ContentItem = {
      id: `content-${Date.now()}`,
      title: input.title,
      type: input.type,
      placement: input.placement,
      surface: input.surface,
      author: "Admin",
      schedule: "—",
      updated: "Just now",
      stage: "Draft",
      body: "",
      scheduleStart: null,
      scheduleEnd: null,
    };
    table.update((rows) => [item, ...rows]);
    return item;
  },

  async update(id, patch) {
    await mockDelay(200);
    let updated: ContentItem | undefined;
    table.update((rows) =>
      rows.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, ...patch, stage: patch.stage ?? c.stage };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Content item ${id} not found`);
    return updated;
  },

  async setStage(id, stage) {
    await mockDelay(220);
    let updated: ContentItem | undefined;
    table.update((rows) =>
      rows.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, stage };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Content item ${id} not found`);
    return updated;
  },
};
