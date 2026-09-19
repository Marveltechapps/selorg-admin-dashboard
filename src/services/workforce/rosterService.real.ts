import { api } from "@/lib/apiClient";
import type { RosterEntry, RosterKpis } from "@/types/workforce";
import type { RosterService, RosterListResult, AvailablePicker } from "./rosterService";

const DEFAULT_KPIS: RosterKpis = {
  rosteredToday: 0, confirmed: 0, unfilled: 0, noShows: 0, swapRequests: 0, fillRate: 0,
};

export const realRosterService: RosterService = {
  async list(date?: string): Promise<RosterListResult> {
    try {
      const qs = date ? `?date=${encodeURIComponent(date)}` : "";
      // api.get already unwraps body.data, so res = { entries, kpis }
      const res = await api.get<{ entries: RosterEntry[]; kpis: RosterKpis }>(`/api/v1/admin/picker/roster${qs}`);
      const entries = res.entries ?? [];
      const kpis = res.kpis ?? {};
      return {
        entries,
        kpis: {
          rosteredToday: kpis.rosteredToday ?? 0,
          confirmed: kpis.confirmed ?? 0,
          unfilled: kpis.unfilled ?? 0,
          noShows: kpis.noShows ?? 0,
          swapRequests: kpis.swapRequests ?? 0,
          fillRate: kpis.fillRate ?? 0,
        },
      };
    } catch {
      return { entries: [], kpis: { ...DEFAULT_KPIS } };
    }
  },

  async availablePickers(shiftName: string): Promise<AvailablePicker[]> {
    try {
      // api.get already unwraps body.data, so res is directly the pickers array
      const res = await api.get<AvailablePicker[]>(`/api/v1/admin/picker/roster/available-pickers?shift=${encodeURIComponent(shiftName)}`);
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  },

  async assign(pickerId: string, shiftName: string, shiftTime?: string, rosterDate?: string): Promise<void> {
    await api.post("/api/v1/admin/picker/roster/assign", { pickerId, shiftName, shiftTime, rosterDate });
  },

  async remove(pickerId: string, shiftName: string): Promise<void> {
    await api.post("/api/v1/admin/picker/roster/remove", { pickerId, shiftName });
  },

  async approveSwap(id: string): Promise<RosterEntry> {
    const res = await api.post<unknown>(`/api/v1/admin/picker/shift-change-requests/${id}/decision`, { decision: "approve" });
    return ((res as any)["data"] ?? res) as RosterEntry;
  },

  async fillGap(id: string): Promise<RosterEntry> {
    const res = await api.patch<unknown>(`/api/v1/admin/picker/pickers/${id}/assignment`, { action: "fill-gap" });
    return ((res as any)["data"] ?? res) as RosterEntry;
  },
};
