import { api } from "@/lib/apiClient";
import type { RolesService, ApiRole, RolesKpis } from "./rolesService";

function extract(res: unknown): ApiRole[] {
  if (Array.isArray(res)) return res as ApiRole[];
  const r = res as Record<string, unknown>;
  return ((r["data"] ?? r["list"] ?? r["roles"] ?? []) as ApiRole[]);
}

export const realRolesService: RolesService = {
  async listRoles(): Promise<ApiRole[]> {
    try {
      const res = await api.get<unknown>("/api/v1/admin/roles");
      return extract(res);
    } catch {
      return [];
    }
  },

  async getKpis(): Promise<RolesKpis> {
    try {
      const roles = await this.listRoles();
      const total = roles.length;
      const underReview = roles.filter((r) => r.status === "review").length;
      return { total, withRefundRights: 0, withApproveRights: 0, changesLast30d: 0, underReview };
    } catch {
      return { total: 0, withRefundRights: 0, withApproveRights: 0, changesLast30d: 0, underReview: 0 };
    }
  },
};
