import { api } from "@/lib/apiClient";
import { CONTENT_STAGES, CONTENT_SURFACES } from "@/types/contentItem";
import type { ContentItem, ContentStage, ContentSurface } from "@/types/contentItem";
import type { ContentDraftInput, ContentPatch, ContentService } from "./contentService";

const ROOT = "/api/v1/customer/admin/cms/pages";

function asRows(res: unknown): Record<string, unknown>[] {
  if (Array.isArray(res)) return res as Record<string, unknown>[];
  const body = res as { list?: unknown; pages?: unknown; items?: unknown };
  const rows = body.list ?? body.pages ?? body.items;
  return Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];
}

function normalize(raw: Record<string, unknown>, index: number): ContentItem {
  const stageRaw = String(raw.stage ?? (raw.status === "published" ? "Published" : "Draft"));
  const surfaceRaw = String(raw.surface ?? "Customer app");
  const stage = (CONTENT_STAGES as readonly string[]).includes(stageRaw) ? (stageRaw as ContentStage) : "Draft";
  const surface = (CONTENT_SURFACES as readonly string[]).includes(surfaceRaw)
    ? (surfaceRaw as ContentSurface)
    : "Customer app";
  return {
    id: String(raw.id ?? raw._id ?? `content-${index}`),
    title: String(raw.title ?? "Untitled"),
    type: String(raw.type ?? "Page"),
    placement: String(raw.placement ?? "—"),
    surface,
    author: String(raw.author ?? "—"),
    schedule: String(raw.schedule ?? "—"),
    updated: String(raw.updated ?? "—"),
    stage,
    body: String(raw.body ?? ""),
    scheduleStart: raw.scheduleStart ? String(raw.scheduleStart) : null,
    scheduleEnd: raw.scheduleEnd ? String(raw.scheduleEnd) : null,
  };
}

export const realContentService: ContentService = {
  async list(): Promise<ContentItem[]> {
    const res = await api.get<unknown>(ROOT, { view: "pipeline", limit: 500 });
    return asRows(res).map(normalize);
  },

  async create(input: ContentDraftInput): Promise<ContentItem> {
    const res = await api.post<Record<string, unknown>>(ROOT, { ...input, stage: "Draft" });
    return normalize(res, 0);
  },

  async update(id: string, patch: ContentPatch): Promise<ContentItem> {
    const res = await api.put<Record<string, unknown>>(`${ROOT}/${id}`, patch);
    return normalize(res, 0);
  },

  async setStage(id: string, stage: ContentStage): Promise<ContentItem> {
    return realContentService.update(id, { stage });
  },
};
