import { api } from "@/lib/apiClient";
import type { ShiftTemplate } from "@/types/workforce";
import type { ShiftsService } from "./shiftsService";

export const realShiftsService: ShiftsService = {
  async list(): Promise<ShiftTemplate[]> {
    // Warehouse staff shifts don't require a storeId
    const res = await api.get<{ list?: ShiftTemplate[]; shifts?: ShiftTemplate[] } | ShiftTemplate[]>(
      "/api/v1/warehouse/staff/shifts",
    );
    if (Array.isArray(res)) return res;
    const r = res as { list?: ShiftTemplate[]; shifts?: ShiftTemplate[] };
    return r.list ?? r.shifts ?? [];
  },

  async activate(id: string): Promise<ShiftTemplate> {
    return api.put<ShiftTemplate>(`/api/v1/warehouse/staff/shifts/${id}`, { status: "active" });
  },

  async update(id: string, patch: Partial<Pick<ShiftTemplate, "hours" | "days" | "breakTime" | "headcountTarget">>): Promise<ShiftTemplate> {
    return api.put<ShiftTemplate>(`/api/v1/warehouse/staff/shifts/${id}`, patch);
  },

  async duplicate(id: string): Promise<ShiftTemplate> {
    // No duplicate endpoint — fetch existing and create a copy
    const existing = await api.get<ShiftTemplate>(`/api/v1/warehouse/staff/shifts/${id}`);
    return api.post<ShiftTemplate>("/api/v1/warehouse/staff/shifts", { ...existing, id: undefined });
  },

  async remove(id: string): Promise<void> {
    // No delete endpoint — deactivate instead
    await api.put(`/api/v1/warehouse/staff/shifts/${id}`, { status: "inactive" });
  },
};
