import { api } from "@/lib/apiClient";
import type { SystemUser } from "@/types/system";
import type { UsersService, AdminUserInput, OtpSentResult, OtpVerifiedResult } from "./usersService";

export const realUsersService: UsersService = {
  async list(): Promise<SystemUser[]> {
    const res = await api.get<{ data?: SystemUser[]; list?: SystemUser[] } | SystemUser[]>("/api/v1/admin/users");
    if (Array.isArray(res)) return res;
    const r = res as { data?: SystemUser[]; list?: SystemUser[] };
    return r.data ?? r.list ?? [];
  },

  async setActive(id: string, active: boolean): Promise<SystemUser> {
    return api.put<SystemUser>(`/api/v1/admin/users/${id}`, { status: active ? "active" : "inactive" });
  },

  async create(input: AdminUserInput): Promise<SystemUser> {
    return api.post<SystemUser>("/api/v1/admin/users", input);
  },

  async sendOtp(email: string): Promise<OtpSentResult> {
    return api.post<OtpSentResult>("/api/v1/admin/users/verification/send-otp", { email });
  },

  async verifyOtp(email: string, otp: string, verificationRequestId: string): Promise<OtpVerifiedResult> {
    return api.post<OtpVerifiedResult>("/api/v1/admin/users/verification/verify-otp", { email, otp, verificationRequestId });
  },
};
