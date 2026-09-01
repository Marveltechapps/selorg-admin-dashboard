import { api } from "@/lib/apiClient";
import type { HomeSection } from "@/types/homeSection";
import type { HomeSectionService } from "./homeSectionService";

export const realHomeSectionService: HomeSectionService = {
  async list(): Promise<HomeSection[]> {
    const res = await api.get<{ list?: HomeSection[] } | HomeSection[]>("/api/v1/customer/admin/home/sections");
    if (Array.isArray(res)) return res;
    return (res as { list?: HomeSection[] }).list ?? [];
  },

  async setEnabled(id: string, enabled: boolean): Promise<HomeSection> {
    return api.put<HomeSection>(`/api/v1/customer/admin/home/sections/${id}`, { enabled });
  },

  async move(_id: string, direction: "up" | "down"): Promise<HomeSection[]> {
    // Use the reorder endpoint; frontend drives order via direction hint
    const res = await api.post<{ list?: HomeSection[]; sections?: HomeSection[] } | HomeSection[]>(
      "/api/v1/customer/admin/home/sections/reorder",
      { direction },
    );
    if (Array.isArray(res)) return res;
    const r = res as { list?: HomeSection[]; sections?: HomeSection[] };
    return r.list ?? r.sections ?? [];
  },
};
