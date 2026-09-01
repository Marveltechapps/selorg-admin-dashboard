import { api } from "@/lib/apiClient";
import type { ContentItem, ContentStage } from "@/types/contentItem";
import type { ContentService } from "./contentService";

export const realContentService: ContentService = {
  async list(): Promise<ContentItem[]> {
    const res = await api.get<{ list?: ContentItem[]; pages?: ContentItem[] } | ContentItem[]>("/api/v1/customer/admin/cms/pages");
    if (Array.isArray(res)) return res;
    const r = res as { list?: ContentItem[]; pages?: ContentItem[] };
    return r.list ?? r.pages ?? [];
  },

  async setStage(id: string, stage: ContentStage): Promise<ContentItem> {
    return api.put<ContentItem>(`/api/v1/customer/admin/cms/pages/${id}`, { stage });
  },
};
