import { api } from "@/lib/apiClient";
import type { MediaAsset } from "@/types/mediaAsset";
import type { MediaService } from "./mediaService";

export const realMediaService: MediaService = {
  async list(): Promise<MediaAsset[]> {
    const res = await api.get<{ list?: MediaAsset[] } | MediaAsset[]>("/api/v1/customer/admin/cms/media");
    if (Array.isArray(res)) return res;
    return (res as { list?: MediaAsset[] }).list ?? [];
  },

  async archive(id: string): Promise<MediaAsset> {
    await api.delete(`/api/v1/customer/admin/cms/media/${id}`);
    return { id, status: "archived" } as MediaAsset;
  },
};
