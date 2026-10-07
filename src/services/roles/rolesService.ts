import type { PermissionAction } from "@/types/auth";

export interface RbacModule {
  id: string;
  label: string;
  group: string;
  /** The actions that mean something on this module; the grid only offers these. */
  actions: PermissionAction[];
  locationType?: "warehouse" | "darkstore";
}

export interface RbacCatalog {
  actions: PermissionAction[];
  modules: RbacModule[];
  roles: { key: string; name: string; description: string; scope: string }[];
  /** System role keys a custom role can be based on. */
  customRoleBases?: string[];
}

export interface RbacRole {
  key: string;
  name: string;
  description: string;
  scope: "global" | "warehouse" | "darkstore" | "stall";
  /** Super Admin is fixed at full access. */
  editable: boolean;
  userCount: number;
  /** Grants currently enforced by the API for this role. */
  permissions: string[];
  /** The shipped defaults the role resets to (a custom role resets to its base role's grants). */
  defaults: string[];
  /** Created on the Roles page; can be deleted once no user holds it. */
  custom?: boolean;
  baseRole?: string | null;
  baseRoleName?: string | null;
  createdAt?: string | null;
  updatedAt: string | null;
}

export interface CreateRoleInput {
  name: string;
  description: string;
  baseRole: string;
  permissions?: string[];
}

export interface RolesService {
  getCatalog(): Promise<RbacCatalog>;
  listRoles(): Promise<RbacRole[]>;
  createRole(input: CreateRoleInput): Promise<RbacRole>;
  saveRolePermissions(key: string, permissions: string[]): Promise<RbacRole>;
  resetRole(key: string): Promise<RbacRole>;
  deleteRole(key: string): Promise<void>;
}
