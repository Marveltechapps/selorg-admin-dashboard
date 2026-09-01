import { api } from "@/lib/apiClient";
import type { Transfer } from "@/types/warehouse";
import type { TransferService } from "./transferService";

const BASE = "/api/v1/warehouse/transfers";

export const realTransferService: TransferService = {
  async list(): Promise<Transfer[]> {
    const res = await api.get<{ list?: Transfer[] } | Transfer[]>(BASE);
    if (Array.isArray(res)) return res;
    return (res as { list?: Transfer[] }).list ?? [];
  },

  async advance(id: string): Promise<Transfer> {
    // Advance to next stage by updating transfer status
    return api.put<Transfer>(`${BASE}/${id}/status`, { action: "advance" });
  },
};
