import { api } from "@/lib/apiClient";
import type { RolesService, ApiRole, RolesKpis, CreateRoleInput } from "./rolesService";

function extract(res: unknown): ApiRole[] {
  if (Array.isArray(res)) return res as ApiRole[];
  const r = res as Record<string, unknown>;
  return ((r["data"] ?? r["list"] ?? r["roles"] ?? []) as ApiRole[]);
}

function roleId(role: ApiRole): string | undefined {
  return role.id || role._id;
}

export const realRolesService: RolesService = {
  async listRoles(): Promise<ApiRole[]> {
    const res = await api.get<unknown>("/api/v1/admin/roles");
    return extract(res);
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

  async saveAccessMatrix(name: string, accessMatrix: string[]): Promise<ApiRole> {
    const existing = (await this.listRoles()).find((role) => role.name === name);
    const id = existing ? roleId(existing) : undefined;
    if (id) {
      return api.put<ApiRole>(`/api/v1/admin/roles/${id}`, { accessMatrix });
    }
    return api.post<ApiRole>("/api/v1/admin/roles", {
      name,
      description: `${name} access`,
      permissions: ["console.access"],
      accessScope: "global",
      roleType: "system",
      accessMatrix,
    });
  },

  async createRole(input: CreateRoleInput): Promise<ApiRole> {
    return api.post<ApiRole>("/api/v1/admin/roles", input);
  },
};
