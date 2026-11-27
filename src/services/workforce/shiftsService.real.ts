import { api } from "@/lib/apiClient";
import type { ShiftTemplate } from "@/types/workforce";
import type { ShiftsService, ShiftTemplateImpact, ShiftTemplatePatch } from "./shiftsService";

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  const inner = r["data"] ?? r["list"] ?? [];
  return Array.isArray(inner) ? inner : [];
}

function extractOne(res: unknown): unknown {
  const r = res as Record<string, unknown>;
  return r["data"] ?? res;
}

export const realShiftsService: ShiftsService = {
  async list(): Promise<ShiftTemplate[]> {
    const res = await api.get<unknown>("/api/v1/admin/config/shift-templates");
    return extract(res) as ShiftTemplate[];
  },

  async create(input) {
    const res = await api.post<unknown>("/api/v1/admin/config/shift-templates", input);
    return extractOne(res) as ShiftTemplate;
  },

  async activate(id: string): Promise<ShiftTemplate> {
    const res = await api.post<unknown>(`/api/v1/admin/config/shift-templates/${id}/activate`, {});
    return extractOne(res) as ShiftTemplate;
  },

  async update(id: string, patch: ShiftTemplatePatch): Promise<ShiftTemplate> {
    const res = await api.put<unknown>(`/api/v1/admin/config/shift-templates/${id}`, patch);
    return extractOne(res) as ShiftTemplate;
  },

  async duplicate(id: string): Promise<ShiftTemplate> {
    const res = await api.post<unknown>(`/api/v1/admin/config/shift-templates/${id}/duplicate`, {});
    return extractOne(res) as ShiftTemplate;
  },

  async impact(id: string): Promise<ShiftTemplateImpact> {
    const res = await api.get<unknown>(`/api/v1/admin/config/shift-templates/${id}/impact`);
    return extractOne(res) as ShiftTemplateImpact;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/v1/admin/config/shift-templates/${id}`);
  },
};
