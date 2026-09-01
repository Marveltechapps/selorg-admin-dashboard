import { api } from "@/lib/apiClient";
import type { Bag } from "@/types/darkstore";
import type { BagsService } from "./bagsService";

export const realBagsService: BagsService = {
  async list(): Promise<Bag[]> {
    // Packing queue represents bags awaiting staging/rack
    const res = await api.get<{ list?: Bag[]; orders?: Bag[] } | Bag[]>("/api/v1/darkstore/packing/queue");
    if (Array.isArray(res)) return res;
    const r = res as { list?: Bag[]; orders?: Bag[] };
    return r.list ?? r.orders ?? [];
  },

  async markRacked(id: string, rack: string): Promise<Bag> {
    // bag-rack endpoint on the order
    return api.patch<Bag>(`/api/v1/darkstore/orders/${id}/bag-rack`, { rack });
  },
};
