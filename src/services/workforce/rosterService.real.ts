import { api } from "@/lib/apiClient";
import type { RosterEntry } from "@/types/workforce";
import type { RosterService } from "./rosterService";

export const realRosterService: RosterService = {
  async list(): Promise<RosterEntry[]> {
    const res = await api.get<{ list?: RosterEntry[] } | RosterEntry[]>("/api/v1/admin/picker/shift-change-requests");
    if (Array.isArray(res)) return res;
    return (res as { list?: RosterEntry[] }).list ?? [];
  },

  async approveSwap(id: string): Promise<RosterEntry> {
    return api.post<RosterEntry>(`/api/v1/admin/picker/shift-change-requests/${id}/decision`, { decision: "approve" });
  },

  async fillGap(id: string): Promise<RosterEntry> {
    return api.patch<RosterEntry>(`/api/v1/admin/picker/pickers/${id}/assignment`, { action: "fill-gap" });
  },
};
