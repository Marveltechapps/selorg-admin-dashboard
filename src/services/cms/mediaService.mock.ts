import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_MEDIA_ASSETS } from "@/services/cms/mediaSeed";
import type { MediaAsset } from "@/types/mediaAsset";
import type { MediaService } from "@/services/cms/mediaService";

const table = createMockTable<MediaAsset>("selorg.cms.media", SEED_MEDIA_ASSETS);

export const mockMediaService: MediaService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async update(id, input) {
    await mockDelay(180);
    let updated: MediaAsset | undefined;
    table.update((rows) =>
      rows.map((a) => {
        if (a.id !== id) return a;
        updated = { ...a, filename: input.title };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Asset ${id} not found`);
    return updated;
  },

  async replace(id, input) {
    await mockDelay(180);
    let updated: MediaAsset | undefined;
    table.update((rows) =>
      rows.map((a) => {
        if (a.id !== id) return a;
        updated = { ...a, imageUrl: input.imageUrl };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Asset ${id} not found`);
    return updated;
  },

  async remove(id) {
    await mockDelay(180);
    table.update((rows) => rows.filter((a) => a.id !== id));
  },

  async archive(id) {
    await mockDelay(220);
    let updated: MediaAsset | undefined;
    table.update((rows) =>
      rows.map((a) => {
        if (a.id !== id) return a;
        updated = { ...a, status: { label: "Archived", tone: "grey" } };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Asset ${id} not found`);
    return updated;
  },
};
