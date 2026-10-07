import { api } from "@/lib/apiClient";
import type { CreateRoleInput, RbacCatalog, RbacRole, RolesService } from "./rolesService";

const BASE = "/api/v1/admin/rbac";

export const realRolesService: RolesService = {
  getCatalog(): Promise<RbacCatalog> {
    return api.get<RbacCatalog>(`${BASE}/catalog`);
  },

  listRoles(): Promise<RbacRole[]> {
    return api.get<RbacRole[]>(`${BASE}/roles`);
  },

  createRole(input: CreateRoleInput): Promise<RbacRole> {
    return api.post<RbacRole>(`${BASE}/roles`, input);
  },

  saveRolePermissions(key: string, permissions: string[]): Promise<RbacRole> {
    return api.put<RbacRole>(`${BASE}/roles/${encodeURIComponent(key)}`, { permissions });
  },

  resetRole(key: string): Promise<RbacRole> {
    return api.post<RbacRole>(`${BASE}/roles/${encodeURIComponent(key)}/reset`);
  },

  async deleteRole(key: string): Promise<void> {
    await api.delete(`${BASE}/roles/${encodeURIComponent(key)}`);
  },
};
