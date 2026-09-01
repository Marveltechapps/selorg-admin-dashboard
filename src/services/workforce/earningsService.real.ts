import { api } from "@/lib/apiClient";
import type { WorkforceEarning, WorkerKind } from "@/types/workforce";
import type { EarningsService } from "./earningsService";

export const realEarningsService: EarningsService = {
  async list(kind: WorkerKind): Promise<WorkforceEarning[]> {
    // Rider: rider-cash payouts; Picker: picker-withdrawals
    const path = kind === "rider"
      ? "/api/v1/admin/finance/rider-cash/payouts"
      : "/api/v1/admin/finance/picker-withdrawals";
    const res = await api.get<{ list?: WorkforceEarning[] } | WorkforceEarning[]>(path);
    if (Array.isArray(res)) return res;
    return (res as { list?: WorkforceEarning[] }).list ?? [];
  },

  async approve(kind: WorkerKind, id: string): Promise<WorkforceEarning> {
    if (kind === "picker") {
      return api.patch<WorkforceEarning>(`/api/v1/admin/finance/picker-withdrawals/${id}`, { action: "approve" });
    }
    // Rider payouts use finance approvals
    return api.post<WorkforceEarning>(`/api/v1/admin/finance/approvals/${id}/decision`, { decision: "approve" });
  },
};
