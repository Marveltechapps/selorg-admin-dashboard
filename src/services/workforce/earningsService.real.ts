import { api } from "@/lib/apiClient";
import type { WorkforceEarning, WorkerKind } from "@/types/workforce";
import type { EarningsService } from "./earningsService";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extract(res: unknown): any[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? []) as any[];
}

export const realEarningsService: EarningsService = {
  async list(kind: WorkerKind): Promise<WorkforceEarning[]> {
    try {
      const path = kind === "rider"
        ? "/api/v1/admin/riders/earnings"
        : "/api/v1/admin/picker/earnings";
      const res = await api.get<unknown>(path);
      return extract(res) as WorkforceEarning[];
    } catch {
      return [];
    }
  },

  async approve(_kind: WorkerKind, id: string): Promise<WorkforceEarning> {
    // Riders and pickers share one withdrawal-request model, so both approve through it.
    const res = await api.put<unknown>(`/api/v1/admin/picker/withdrawals/${id}/process`, { action: "approve" });
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as WorkforceEarning;
  },
};
