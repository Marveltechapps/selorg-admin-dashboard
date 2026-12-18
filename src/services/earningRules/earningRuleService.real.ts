import { api } from "@/lib/apiClient";
import type { EarningRule } from "@/types/earningRule";
import type { EarningRuleService, EarningRuleAction } from "./earningRuleService";

function extract(res: unknown): unknown[] {
  if (Array.isArray(res)) return res;
  const r = res as Record<string, unknown>;
  const inner = r["data"] ?? r["list"] ?? [];
  return Array.isArray(inner) ? inner : [];
}

export const realEarningRuleService: EarningRuleService = {
  async list(): Promise<EarningRule[]> {
    const res = await api.get<unknown>("/api/v1/admin/config/earning-rules");
    return extract(res) as EarningRule[];
  },

  async create(input) {
    const res = await api.post<unknown>("/api/v1/admin/config/earning-rules", input);
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as EarningRule;
  },

  async update(id, input) {
    const res = await api.put<unknown>(`/api/v1/admin/config/earning-rules/${id}`, input);
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as EarningRule;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/v1/admin/config/earning-rules/${id}`);
  },

  async applyAction(id: string, action: EarningRuleAction): Promise<EarningRule> {
    const res = await api.post<unknown>(`/api/v1/admin/config/earning-rules/${id}/${ACTION_PATH[action]}`, {});
    const r = (res as Record<string, unknown>)["data"] ?? res;
    return r as EarningRule;
  },
};

const ACTION_PATH: Record<EarningRuleAction, string> = {
  "Submit for approval": "submit",
  "Approve rule": "approve",
  "Schedule rule": "schedule",
  "Resolve conflict": "resolve",
  "Expire rule": "expire",
};
