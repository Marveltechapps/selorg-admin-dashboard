import { api } from "@/lib/apiClient";
import type { MediaAsset } from "@/types/mediaAsset";
import type { MediaEditInput, MediaReplaceInput, MediaService } from "./mediaService";

export const realMediaService: MediaService = {
  async list(): Promise<MediaAsset[]> {
    const res = await api.get<{ list?: MediaAsset[] } | MediaAsset[]>("/api/v1/customer/admin/cms/media");
    if (Array.isArray(res)) return res;
    return (res as { list?: MediaAsset[] }).list ?? [];
  },

  async archive(id: string): Promise<MediaAsset> {
    await realMediaService.remove(id);
    return { id, status: { label: "Archived", tone: "grey" }, filename: "", format: "", dimensions: "", usedIn: "", uploadedBy: "", size: "", updated: "", categories: [] };
  },

  async update(id: string, input: MediaEditInput): Promise<MediaAsset> {
    await api.put(`/api/v1/customer/admin/cms/media/${encodeURIComponent(id)}`, input);
    return { id } as MediaAsset;
  },

  async replace(id: string, input: MediaReplaceInput): Promise<MediaAsset> {
    await api.put(`/api/v1/customer/admin/cms/media/${encodeURIComponent(id)}`, input);
    return { id } as MediaAsset;
  },

  async remove(id: string, currentUrl?: string): Promise<void> {
    const query = currentUrl ? `?url=${encodeURIComponent(currentUrl)}` : "";
    await api.delete(`/api/v1/customer/admin/cms/media/${encodeURIComponent(id)}${query}`);
  },
};
