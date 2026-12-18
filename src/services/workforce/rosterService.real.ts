import { api } from "@/lib/apiClient";
import type { RosterEntry, RosterKpis } from "@/types/workforce";
import type { RosterService, RosterListResult, AvailablePicker } from "./rosterService";

const BASE = "/api/v1/admin/picker/roster";

export const realRosterService: RosterService = {
  async list(date?: string): Promise<RosterListResult> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : "";
    const res = await api.get<{ entries: RosterEntry[]; kpis: Partial<RosterKpis> }>(`${BASE}${qs}`);
    const kpis = res.kpis ?? {};
    return {
      entries: res.entries ?? [],
      kpis: {
        rosteredToday: kpis.rosteredToday ?? 0,
        confirmed: kpis.confirmed ?? 0,
        unfilled: kpis.unfilled ?? 0,
        noShows: kpis.noShows ?? 0,
        slots: kpis.slots ?? 0,
        fillRate: kpis.fillRate ?? 0,
      },
    };
  },

  async availablePickers(shiftId: string): Promise<AvailablePicker[]> {
    const res = await api.get<AvailablePicker[]>(`${BASE}/available-pickers?shiftId=${encodeURIComponent(shiftId)}`);
    return Array.isArray(res) ? res : [];
  },

  async assign(shiftId, pickerId) {
    await api.post(`${BASE}/assign`, { shiftId, pickerId });
  },

  async swap(pickerId, fromShiftId, toShiftId) {
    await api.post(`${BASE}/swap`, { pickerId, fromShiftId, toShiftId });
  },

  async remove(shiftId, pickerId, reason) {
    await api.post(`${BASE}/remove`, { shiftId, pickerId, ...(reason ? { reason } : {}) });
  },

  async remind(shiftId) {
    const res = await api.post<{ reminded?: number }>(`${BASE}/remind`, { shiftId });
    return res?.reminded ?? 0;
  },

  async approveSwap(id: string): Promise<RosterEntry> {
    const res = await api.post<unknown>(`/api/v1/admin/picker/shift-change-requests/${id}/decision`, { decision: "approve" });
    return ((res as Record<string, unknown>)["data"] ?? res) as RosterEntry;
  },
};
