import type { ContentItem, ContentStage } from "@/types/contentItem";

export interface ContentService {
  list(): Promise<ContentItem[]>;
  setStage(id: string, stage: ContentStage): Promise<ContentItem>;
}
