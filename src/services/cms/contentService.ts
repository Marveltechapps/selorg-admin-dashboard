import type { ContentItem, ContentStage, ContentSurface } from "@/types/contentItem";

export interface ContentDraftInput {
  title: string;
  type: string;
  surface: ContentSurface;
  placement: string;
}

export interface ContentPatch {
  title?: string;
  body?: string;
  type?: string;
  surface?: ContentSurface;
  placement?: string;
  stage?: ContentStage;
  scheduleStart?: string | null;
  scheduleEnd?: string | null;
}

export interface ContentService {
  list(): Promise<ContentItem[]>;
  create(input: ContentDraftInput): Promise<ContentItem>;
  update(id: string, patch: ContentPatch): Promise<ContentItem>;
  setStage(id: string, stage: ContentStage): Promise<ContentItem>;
}
