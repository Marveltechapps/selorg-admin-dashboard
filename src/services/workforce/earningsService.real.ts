import { api } from "@/lib/apiClient";
import type { WorkforceEarning, WorkerKind } from "@/types/workforce";
import type { EarningsService } from "./earningsService";

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  const inner = r["data"] ?? r["list"] ?? [];
  return Array.isArray(inner) ? inner : [];
}

export const realEarningsService: EarningsService = {
  async list(kind: WorkerKind): Promise<WorkforceEarning[]> {
    const path = kind === "rider"
      ? "/api/v1/admin/riders/earnings"
      : "/api/v1/admin/picker/earnings";
    const res = await api.get<unknown>(path);
    return extract(res) as WorkforceEarning[];
  },

  async approve(_kind: WorkerKind, id: string): Promise<WorkforceEarning> {
    return settleWithdrawal(id, { action: "APPROVED" });
  },

  async reject(_kind: WorkerKind, id: string, reason: string): Promise<WorkforceEarning> {
    return settleWithdrawal(id, { action: "REJECTED", rejectionReason: reason });
  },

  async recordTransfer(_kind: WorkerKind, id: string, paymentReference: string): Promise<WorkforceEarning> {
    return settleWithdrawal(id, { action: "PAID", paymentReference });
  },
};

function settleWithdrawal(id: string, body: Record<string, string>): Promise<WorkforceEarning> {
  return api.put<unknown>(`/api/v1/admin/picker/withdrawals/${id}/process`, body).then((res) => {
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as WorkforceEarning;
  });
}
