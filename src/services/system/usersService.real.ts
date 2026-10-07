import { api } from "@/lib/apiClient";
import type { Badge } from "@/types/common";
import type { SystemUser } from "@/types/system";
import type {
  UsersService,
  AdminUserInput,
  AdminUserUpdate,
  OtpSentResult,
  OtpVerifiedResult,
  PasswordResetResult,
  UserLocationAccess,
  UserLocationAccessUpdate,
} from "./usersService";

function isDirectoryShape(raw: Record<string, unknown>): boolean {
  return raw.accountStatus === "active" || raw.accountStatus === "invited" || raw.accountStatus === "deactivated";
}

/** Directory records use a string status. The users board expects accountStatus plus a badge. */
function mapUser(raw: Record<string, unknown>): SystemUser {
  if (isDirectoryShape(raw) && raw.status && typeof raw.status === "object") {
    return raw as unknown as SystemUser;
  }
  const directoryStatus = typeof raw.status === "string" ? raw.status : "active";
  const accountStatus: SystemUser["accountStatus"] =
    directoryStatus === "inactive" || directoryStatus === "suspended" ? "deactivated" : "active";
  const status: Badge =
    accountStatus === "deactivated"
      ? { label: directoryStatus === "suspended" ? "Suspended" : "Deactivated", tone: "grey" }
      : { label: "Active", tone: "green" };
  const roleKey =
    (typeof raw.roleName === "string" && raw.roleName) ||
    (typeof raw.role === "string" && raw.role) ||
    "—";
  const role = roleKey === "stall_manager" ? "Stall Manager" : roleKey;
  const uniqueId = typeof raw.uniqueId === "string" && raw.uniqueId ? raw.uniqueId : undefined;
  return {
    id: String(raw.id || raw._id || ""),
    uniqueId,
    name: String(raw.name || "—"),
    role,
    department: typeof raw.department === "string" ? raw.department : "",
    scope: String(raw.accessLevel || raw.department || "—"),
    email: String(raw.email || "—"),
    moduleCount: "—",
    sensitiveRights: "—",
    lastLogin: raw.lastLogin
      ? new Date(String(raw.lastLogin)).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
      : "Never",
    twoFactor: raw.twoFactorEnabled ? "On" : "Off",
    status,
    accountStatus,
    flagged: accountStatus === "active" && !raw.twoFactorEnabled,
  };
}

function unwrapUsers(res: unknown): SystemUser[] {
  const rows = Array.isArray(res)
    ? res
    : ((res as { data?: unknown[]; list?: unknown[] }).data ?? (res as { list?: unknown[] }).list ?? []);
  return rows.map((row) => mapUser((row ?? {}) as Record<string, unknown>));
}

export const realUsersService: UsersService = {
  async list(): Promise<SystemUser[]> {
    const res = await api.get<unknown>("/api/v1/admin/users");
    return unwrapUsers(res);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/v1/admin/users/${id}`);
  },

  async setActive(id: string, active: boolean): Promise<SystemUser> {
    const res = await api.put<unknown>(`/api/v1/admin/users/${id}`, { status: active ? "active" : "inactive" });
    return mapUser((res ?? {}) as Record<string, unknown>);
  },

  async create(input: AdminUserInput): Promise<SystemUser> {
    const res = await api.post<unknown>("/api/v1/admin/users", input);
    return mapUser((res ?? {}) as Record<string, unknown>);
  },

  async update(id: string, input: AdminUserUpdate): Promise<SystemUser> {
    const res = await api.put<unknown>(`/api/v1/admin/users/${id}`, input);
    return mapUser((res ?? {}) as Record<string, unknown>);
  },

  async getAccess(id: string): Promise<UserLocationAccess> {
    const res = await api.get<Record<string, unknown>>(`/api/v1/admin/users/${id}`);
    const raw = ((res as { data?: Record<string, unknown> })?.data ?? res) as Record<string, unknown>;
    return {
      role: typeof raw.role === "string" ? raw.role : "",
      assignedStores: Array.isArray(raw.assignedStores) ? raw.assignedStores.map(String) : [],
      primaryStoreId: typeof raw.primaryStoreId === "string" ? raw.primaryStoreId : "",
      restrictToAssignment: raw.restrictToAssignment === true,
    };
  },

  async updateAccess(id: string, input: UserLocationAccessUpdate): Promise<void> {
    await api.put<unknown>(`/api/v1/admin/users/${id}`, input);
  },

  async assignRole(id: string, roleKey: string): Promise<SystemUser> {
    const res = await api.put<unknown>(`/api/v1/admin/users/${id}/role`, { roleId: roleKey });
    return mapUser((res ?? {}) as Record<string, unknown>);
  },

  async resetPassword(id: string): Promise<PasswordResetResult> {
    return api.put<PasswordResetResult>(`/api/v1/admin/users/${id}/reset-password`, { sendEmail: true });
  },

  async sendOtp(email: string, name?: string): Promise<OtpSentResult> {
    return api.post<OtpSentResult>("/api/v1/admin/users/verification/send-otp", { email, name });
  },

  async verifyOtp(email: string, otp: string, verificationRequestId: string): Promise<OtpVerifiedResult> {
    return api.post<OtpVerifiedResult>("/api/v1/admin/users/verification/verify-otp", { email, otp, verificationRequestId });
  },
};
