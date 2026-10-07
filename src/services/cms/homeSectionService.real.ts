import { api, getToken } from "@/lib/apiClient";
import type { HomeBuilderInput, HomeCollectionOption, HomePublishState, HomeSection } from "@/types/homeSection";
import type { HomeSectionService } from "./homeSectionService";

const ROOT = "/api/v1/customer/admin/home/builder";

function asList(res: { list?: HomeSection[] } | HomeSection[]): HomeSection[] {
  if (Array.isArray(res)) return res;
  return res.list ?? [];
}

export const realHomeSectionService: HomeSectionService = {
  async list(): Promise<HomeSection[]> {
    const res = await api.get<{ list?: HomeSection[] } | HomeSection[]>(ROOT);
    return asList(res);
  },

  async setEnabled(id: string, enabled: boolean): Promise<HomeSection> {
    return api.put<HomeSection>(`${ROOT}/${id}/enabled`, { enabled });
  },

  async move(id: string, direction: "up" | "down"): Promise<HomeSection[]> {
    const sections = [...(await realHomeSectionService.list())].sort((a, b) => a.order - b.order);
    const index = sections.findIndex((section) => section.id === id);
    const swap = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swap < 0 || swap >= sections.length) return sections;
    const ids = sections.map((section) => section.id);
    const current = ids[index]!;
    ids[index] = ids[swap]!;
    ids[swap] = current;
    const res = await api.post<{ list?: HomeSection[] } | HomeSection[]>(`${ROOT}/reorder`, { ids });
    return asList(res);
  },

  async create(input: HomeBuilderInput): Promise<HomeSection> {
    return api.post<HomeSection>(ROOT, input);
  },

  async update(id: string, input: HomeBuilderInput): Promise<HomeSection> {
    return api.put<HomeSection>(`${ROOT}/${id}`, input);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`${ROOT}/${id}`);
  },

  async removeSlide(sectionId: string, bannerId: string): Promise<HomeSection> {
    return api.delete<HomeSection>(`${ROOT}/${sectionId}/slides/${bannerId}`);
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("image", file);
    const token = getToken();
    const baseUrl = import.meta.env["VITE_API_BASE_URL"] || import.meta.env["VITE_API_URL"] || "http://localhost:3333";
    const res = await fetch(`${baseUrl}${ROOT}/upload-image`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { message?: string }).message || "Image upload failed");
    }
    const url = (data as { data?: { url?: string } }).data?.url;
    if (!url) throw new Error("No URL returned from upload");
    return url;
  },

  publishState(): Promise<HomePublishState> {
    return api.get<HomePublishState>(`${ROOT}/publish-state`);
  },

  publish(): Promise<HomePublishState> {
    return api.post<HomePublishState>(`${ROOT}/publish`);
  },

  revert(): Promise<HomePublishState> {
    return api.post<HomePublishState>(`${ROOT}/revert`);
  },

  async collections(): Promise<HomeCollectionOption[]> {
    const res = await api.get<{ list?: HomeCollectionOption[] } | HomeCollectionOption[]>(`${ROOT}/collections`);
    if (Array.isArray(res)) return res;
    return res.list ?? [];
  },
};
