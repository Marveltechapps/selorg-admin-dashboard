import { api } from "@/lib/apiClient";
import type { EarningRule } from "@/types/earningRule";
import type { EarningRuleService, EarningRuleAction } from "./earningRuleService";

function extract(res: unknown): any[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  return (r["data"] ?? r["list"] ?? []) as any[];
}

export const realEarningRuleService: EarningRuleService = {
  async list(): Promise<EarningRule[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/config/earning-rules");
      return extract(res) as EarningRule[];
    } catch {
      return [];
    }
  },

  async create(input) {
    const res = await api.post<unknown>("/api/v1/admin/config/earning-rules", input);
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as EarningRule;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/v1/admin/config/earning-rules/${id}`);
  },

  async applyAction(id: string, action: EarningRuleAction): Promise<EarningRule> {
    const res = await api.put<unknown>(`/api/v1/admin/config/earning-rules/${id}`, { action });
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as EarningRule;
  },
};
