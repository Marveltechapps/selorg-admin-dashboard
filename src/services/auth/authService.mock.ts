import type { AdminScope, AdminUser, Role } from "@/types/auth";
import { mockDelay, MockApiError } from "@/services/mockDb";
import { SEED_ADMIN_USERS } from "@/services/auth/seed";
import type { AuthService, LoginRequest, LoginResult } from "@/services/auth/authService";

export const mockAuthService: AuthService = {
  // No `role` in the request: the role comes from the account, matching the real service.
  async login({ email, password }: LoginRequest): Promise<LoginResult> {
    await mockDelay();
    if (!email || !password) {
      throw new MockApiError("Enter your work email and password.");
    }
    return { requiresOtp: true, email };
  },

  async fetchMe(): Promise<AdminUser> {
    await mockDelay(120);
    return SEED_ADMIN_USERS[0]!;
  },

  async verifyOtp(email: string, code: string, role: Role): Promise<AdminUser> {
    await mockDelay(320);
    if (!/^\d{6}$/.test(code)) {
      throw new MockApiError("Enter the 6-digit code from your authenticator app.");
    }
    const matched = SEED_ADMIN_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (matched) return matched;
    // Unrecognised work email — still lets the reviewer explore the prototype, scoped to
    // whatever role was picked on the login screen. Labelled "Guest" rather than deriving a name
    // from the typed email, which produced odd fragments (e.g. "company.commi…") in the topbar.
    const guestScope: AdminScope = {
      mode: "global",
      types: ["warehouse", "darkstore"],
      warehouseKeys: [],
      storeIds: [],
      primary: null,
    };
    return {
      id: "U-guest",
      name: "Guest",
      email,
      role,
      scope: "All locations",
      locationScope: guestScope,
      locations: [],
      twoFactorEnabled: true,
      status: "active",
    };
  },

  async resendOtp(): Promise<void> {
    await mockDelay(200);
  },
};
