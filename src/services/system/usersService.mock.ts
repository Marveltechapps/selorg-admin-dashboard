import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_SYSTEM_USERS } from "@/services/system/usersSeed";
import type { SystemUser } from "@/types/system";
import type { UsersService, AdminUserInput, OtpSentResult, OtpVerifiedResult } from "@/services/system/usersService";

/** Location assignments kept in memory for the mock users service. */
const mockAccess = new Map<string, import("./usersService").UserLocationAccess>();

const table = createMockTable<SystemUser>("selorg.system.users", SEED_SYSTEM_USERS);

export const mockUsersService: UsersService = {
  async list() {
    await mockDelay();
    return table.all();
  },

  async remove(id) {
    await mockDelay(180);
    const before = table.all().length;
    table.update((rows) => rows.filter((u) => u.id !== id));
    if (table.all().length === before) throw new MockApiError(`User ${id} not found`);
  },

  async setActive(id, active) {
    await mockDelay(220);
    let updated: SystemUser | undefined;
    table.update((rows) =>
      rows.map((u) => {
        if (u.id !== id) return u;
        updated = {
          ...u,
          accountStatus: active ? "active" : "deactivated",
          status: active ? { label: "Active", tone: "green" } : { label: "Deactivated", tone: "grey" },
          flagged: false,
        };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`User ${id} not found`);
    return updated;
  },

  async create(input: AdminUserInput): Promise<SystemUser> {
    await mockDelay(300);
    const newUser: SystemUser = {
      id: `usr-${Date.now()}`,
      name: input.name,
      email: input.email,
      role: input.roleId ?? "admin",
      scope: "Store Limited",
      moduleCount: "0",
      sensitiveRights: "None",
      lastLogin: "Never",
      twoFactor: "Off",
      accountStatus: "active",
      flagged: false,
      status: { label: "Active", tone: "green" },
    };
    table.update((rows) => [...rows, newUser]);
    return newUser;
  },

  async update(id, input) {
    await mockDelay(200);
    let updated: SystemUser | undefined;
    table.update((rows) =>
      rows.map((u) => {
        if (u.id !== id) return u;
        updated = { ...u, name: input.name, department: input.department };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`User ${id} not found`);
    return updated;
  },

  async getAccess(id) {
    await mockDelay(100);
    return mockAccess.get(id) ?? { role: "", assignedStores: [], primaryStoreId: "", restrictToAssignment: false };
  },

  async updateAccess(id, input) {
    await mockDelay(100);
    mockAccess.set(id, { role: mockAccess.get(id)?.role ?? "", ...input });
  },

  async assignRole(id, roleKey) {
    await mockDelay(200);
    let updated: SystemUser | undefined;
    table.update((rows) =>
      rows.map((u) => {
        if (u.id !== id) return u;
        updated = { ...u, role: roleKey };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`User ${id} not found`);
    return updated;
  },

  async resetPassword(id) {
    await mockDelay(200);
    if (!table.all().some((u) => u.id === id)) throw new MockApiError(`User ${id} not found`);
    return { emailSent: true };
  },

  async sendOtp(email: string): Promise<OtpSentResult> {
    await mockDelay(200);
    return {
      verificationRequestId: `mock-vr-${Date.now()}`,
      expiresAt: new Date(Date.now() + 600_000).toISOString(),
      sentTo: email,
      devOtp: "123456",
    };
  },

  async verifyOtp(email: string, otp: string, _verificationRequestId: string): Promise<OtpVerifiedResult> {
    await mockDelay(200);
    if (otp !== "123456") throw new MockApiError("Invalid OTP. Use 123456 in mock mode.");
    return { emailVerifiedToken: `mock-token-${Date.now()}`, email };
  },
};
