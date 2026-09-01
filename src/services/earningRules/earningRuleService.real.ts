import { api } from "@/lib/apiClient";
import type { EarningRule } from "@/types/earningRule";
import type { EarningRuleService, EarningRuleAction } from "./earningRuleService";

export const realEarningRuleService: EarningRuleService = {
  async list(): Promise<EarningRule[]> {
    // Finance commission slabs are the closest concept to earning rules
    const res = await api.get<{ list?: EarningRule[]; rules?: EarningRule[] } | EarningRule[]>(
      "/api/v1/admin/finance/config/commission-slabs",
    );
    if (Array.isArray(res)) return res;
    const r = res as { list?: EarningRule[]; rules?: EarningRule[] };
    return r.list ?? r.rules ?? [];
  },

  async applyAction(id: string, action: EarningRuleAction): Promise<EarningRule> {
    // Route to finance approvals for rule lifecycle actions
    return api.post<EarningRule>(`/api/v1/admin/finance/approvals/${id}/decision`, { action });
  },
};
