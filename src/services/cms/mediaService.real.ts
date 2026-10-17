import { api, getToken } from "@/lib/apiClient";
import type { MediaAsset } from "@/types/mediaAsset";
import type { MediaEditInput, MediaReplaceInput, MediaService, MediaUploadInput } from "./mediaService";

function apiBase(): string {
  return import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333";
}

async function postMediaFile(
  file: File,
  input: { title?: string; playback?: MediaUploadInput["playback"]; storeOnly?: boolean },
): Promise<MediaAsset> {
  const formData = new FormData();
  formData.append("file", file);
  if (input.title?.trim()) formData.append("title", input.title.trim());
  if (input.playback) formData.append("playback", JSON.stringify(input.playback));
  if (input.storeOnly) formData.append("storeOnly", "1");
  const token = getToken();
  const res = await fetch(`${apiBase()}/api/v1/customer/admin/cms/media`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const body = data as { message?: string; error?: string | { message?: string } };
    const message = body.message
      || (typeof body.error === "string" ? body.error : body.error?.message)
      || "Upload failed";
    throw new Error(message);
  }
  const asset = (data as { data?: MediaAsset }).data;
  if (!asset) throw new Error("No asset returned from upload");
  return asset;
}

export const realMediaService: MediaService = {
  async list(): Promise<MediaAsset[]> {
    const res = await api.get<{ list?: MediaAsset[] } | MediaAsset[]>("/api/v1/customer/admin/cms/media");
    if (Array.isArray(res)) return res;
    return (res as { list?: MediaAsset[] }).list ?? [];
  },

  async store(file: File): Promise<string> {
    const asset = await postMediaFile(file, { storeOnly: true });
    if (!asset.imageUrl) throw new Error("No URL returned from upload");
    return asset.imageUrl;
  },

  async upload(input: MediaUploadInput): Promise<MediaAsset> {
    return postMediaFile(input.file, { title: input.title, playback: input.playback });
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
