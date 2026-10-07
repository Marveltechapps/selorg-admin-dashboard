import { api } from "@/lib/apiClient";
import type { PayoutRun, PayoutRunDetail, PayoutWorkforce } from "@/types/workforce";
import type { PayoutsService } from "./payoutsService";

const BASE = "/api/v1/admin/workforce/payout-runs";

export const realPayoutsService: PayoutsService = {
  async list(): Promise<PayoutRun[]> {
    const res = await api.get<PayoutRun[]>(BASE);
    return Array.isArray(res) ? res : [];
  },

  async get(id: string): Promise<PayoutRunDetail> {
    return api.get<PayoutRunDetail>(`${BASE}/${id}`);
  },

  async generate(weekStart: string, workforce: PayoutWorkforce): Promise<PayoutRun> {
    return api.post<PayoutRun>(BASE, { weekStart, workforce });
  },

  async approveRun(id: string): Promise<PayoutRun> {
    return api.post<PayoutRun>(`${BASE}/${id}/approve`);
  },
};
