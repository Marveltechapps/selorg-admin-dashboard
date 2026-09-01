import { api } from "@/lib/apiClient";
import type { PickingOrder } from "@/types/darkstore";
import type { PickingService } from "./pickingService";

export const realPickingService: PickingService = {
  async list(): Promise<PickingOrder[]> {
    // Darkstore picklists represent picking orders
    const res = await api.get<{ list?: PickingOrder[]; picklists?: PickingOrder[] } | PickingOrder[]>("/api/v1/darkstore/picklists");
    if (Array.isArray(res)) return res;
    const r = res as { list?: PickingOrder[]; picklists?: PickingOrder[] };
    return r.list ?? r.picklists ?? [];
  },

  async reassignPicker(id: string, picker: string): Promise<PickingOrder> {
    // Assign picker to picklist
    return api.post<PickingOrder>(`/api/v1/darkstore/picklists/${id}/assign`, { picker });
  },
};
