import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_HOME_SECTIONS } from "@/services/cms/homeSectionSeed";
import type { HomeBuilderInput, HomePublishState, HomeSection } from "@/types/homeSection";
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

  async create(input: HomeBuilderInput) {
    await mockDelay();
    const row: HomeSection = {
      id: `section-${Date.now()}`,
      section: input.title || input.component,
      component: input.component,
      boundContent: input.text || "Bound",
      surface: "Customer app + Web",
      author: "You",
      order: table.all().length + 1,
      updated: "Just now",
      status: { label: "Enabled", tone: "green" },
      imageUrl: input.imageUrl,
      text: input.text,
      link: input.link,
    };
    table.update((rows) => [...rows, row]);
    return row;
  },

  async update(id, input) {
    await mockDelay();
    let updated: HomeSection | undefined;
    table.update((rows) =>
      rows.map((section) => {
        if (section.id !== id) return section;
        updated = {
          ...section,
          section: input.title || section.section,
          text: input.text ?? section.text,
          link: input.link ?? section.link,
          imageUrl: input.imageUrl || section.imageUrl,
          boundContent: input.text || section.boundContent,
        };
        return updated;
      }),
    );
    if (!updated) throw new MockApiError(`Section ${id} not found`);
    return updated;
  },

  async remove(id) {
    await mockDelay();
    table.update((rows) => rows.filter((section) => section.id !== id));
  },

  async removeSlide(sectionId) {
    return mockHomeSectionService.update(sectionId, { component: "Hero banner" });
  },

  async uploadImage() {
    await mockDelay();
    return "https://selorg-product-images.s3.ap-south-1.amazonaws.com/home-banners/preview.jpg";
  },

  async collections() {
    await mockDelay();
    return [];
  },

  async publishState() {
    await mockDelay();
    return mockPublishState;
  },

  async publish() {
    await mockDelay();
    mockPublishState = {
      published: true,
      version: mockPublishState.version + 1,
      lastPublishedAt: new Date().toISOString(),
      lastPublishedBy: "You",
      hasUnpublishedChanges: false,
    };
    return mockPublishState;
  },

  async revert() {
    await mockDelay();
    mockPublishState = { ...mockPublishState, hasUnpublishedChanges: false };
    return mockPublishState;
  },
};

let mockPublishState: HomePublishState = {
  published: false,
  version: 0,
  lastPublishedAt: null,
  lastPublishedBy: null,
  hasUnpublishedChanges: true,
};
