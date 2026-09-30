import type { RolesService, ApiRole, RolesKpis, CreateRoleInput } from "./rolesService";

const MOCK_ROLES: ApiRole[] = [
  { _id: "1", name: "Super Admin", scope: "Global", userCount: 2, moduleCount: 26, sensitiveRights: "All rights", twoFactorRequired: true, status: "system" },
  { _id: "2", name: "Operations Admin", scope: "Global", userCount: 4, moduleCount: 14, sensitiveRights: "Approve, Assign", twoFactorRequired: true, status: "active" },
  { _id: "3", name: "Warehouse Manager", scope: "WH-01", userCount: 3, moduleCount: 8, sensitiveRights: "Approve", twoFactorRequired: true, status: "active" },
  { _id: "4", name: "Dark Store Manager", scope: "Assigned store", userCount: 18, moduleCount: 9, sensitiveRights: "Assign", twoFactorRequired: true, status: "active" },
  { _id: "5", name: "Rider Manager", scope: "All hubs", userCount: 2, moduleCount: 5, sensitiveRights: "Assign", twoFactorRequired: false, status: "review" },
  { _id: "6", name: "Customer Support", scope: "Global", userCount: 8, moduleCount: 6, sensitiveRights: "Refund (≤ ₹500)", twoFactorRequired: true, status: "active" },
  { _id: "7", name: "Finance Admin", scope: "Global", userCount: 3, moduleCount: 6, sensitiveRights: "Refund, Export", twoFactorRequired: true, status: "active" },
  { _id: "8", name: "Catalog Manager", scope: "Global", userCount: 1, moduleCount: 4, sensitiveRights: "Approve", twoFactorRequired: false, status: "review" },
];

export const mockRolesService: RolesService = {
  async listRoles(): Promise<ApiRole[]> {
    return MOCK_ROLES;
  },
  async getKpis(): Promise<RolesKpis> {
    return { total: 8, withRefundRights: 3, withApproveRights: 5, changesLast30d: 17, underReview: 2 };
  },
  async saveAccessMatrix(name: string, accessMatrix: string[]): Promise<ApiRole> {
    const existing = MOCK_ROLES.find((role) => role.name === name);
    if (existing) {
      existing.accessMatrix = accessMatrix;
      return existing;
    }
    const created: ApiRole = { _id: String(MOCK_ROLES.length + 1), name, accessMatrix, status: "active" };
    MOCK_ROLES.push(created);
    return created;
  },
  async createRole(input: CreateRoleInput): Promise<ApiRole> {
    const created: ApiRole = {
      _id: String(MOCK_ROLES.length + 1),
      name: input.name,
      scope: input.accessScope ?? "Global",
      accessScope: input.accessScope,
      accessMatrix: input.accessMatrix,
      status: "active",
      userCount: 0,
    };
    MOCK_ROLES.push(created);
    return created;
  },
};
