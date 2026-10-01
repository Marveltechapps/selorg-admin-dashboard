import { api } from "@/lib/apiClient";
import type { RbacCatalog, RbacRole, RolesService } from "./rolesService";

const BASE = "/api/v1/admin/rbac";

export const realRolesService: RolesService = {
  getCatalog(): Promise<RbacCatalog> {
    return api.get<RbacCatalog>(`${BASE}/catalog`);
  },

  listRoles(): Promise<RbacRole[]> {
    return api.get<RbacRole[]>(`${BASE}/roles`);
  },

  saveRolePermissions(key: string, permissions: string[]): Promise<RbacRole> {
    return api.put<RbacRole>(`${BASE}/roles/${encodeURIComponent(key)}`, { permissions });
  },

  resetRole(key: string): Promise<RbacRole> {
    return api.post<RbacRole>(`${BASE}/roles/${encodeURIComponent(key)}/reset`);
  },
};
