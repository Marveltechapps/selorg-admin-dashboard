import { api } from "@/lib/apiClient";
import type { AdminScope, AdminUser, OtpChallenge, Role, ScopedLocation } from "@/types/auth";
import type { AuthService, LoginRequest, LoginResult } from "@/services/auth/authService";

interface LoginApiResponse {
  token: string;
  user: {
    id?: string;
    _id?: string;
    name?: string;
    email: string;
    role: string;
  };
}

interface MeApiResponse {
  user: { id: string; email: string; name?: string; phone?: string; role: string; roleKey?: string | null; roleName?: string | null; uniqueId?: string };
  /** The grants the API enforces for this account; the only input to dashboard access. */
  permissions: string[];
  scope: AdminScope;
  locations: ScopedLocation[];
}

/**
 * Backend role string → console role.
 *
 * The keys are what the server actually stores. `getDashboardRole()` writes the short forms
 * (`warehouse`, `darkstore`, `merch`), so the long forms are accepted too for directory roles
 * that pass through unchanged.
 *
 * Unknown roles throw. This used to fall back to "Super Admin", which meant a role the console
 * did not recognise — including the short forms the server writes — was shown the full admin
 * navigation.
 */
const ROLE_MAP: Record<string, Role> = {
  super_admin: "Super Admin",
  superadmin: "Super Admin",
  // A plain `admin` is an operations admin, not a super admin: super admin is the only role
  // that should see System and Roles & Permissions.
  admin: "Operations Admin",
  operations_admin: "Operations Admin",
  warehouse: "Warehouse Manager",
  warehouse_ops: "Warehouse Manager",
  warehouse_manager: "Warehouse Manager",
  darkstore: "Dark Store Manager",
  store_manager: "Dark Store Manager",
  dark_store_manager: "Dark Store Manager",
  rider: "Rider Manager",
  rider_manager: "Rider Manager",
  support_agent: "Customer Support",
  customer_support: "Customer Support",
  finance: "Finance Admin",
  finance_admin: "Finance Admin",
  merch: "Catalog Manager",
  catalog_manager: "Catalog Manager",
  stall_manager: "Stall Manager",
  container_stall_manager: "Stall Manager",
};

export function mapRole(role: string): Role {
  const key = String(role ?? "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  const hit = ROLE_MAP[key];
  if (!hit) {
    throw new Error("Your account role is not recognised by this console. Contact an administrator.");
  }
  return hit;
}

/** Header label for the user's location scope. */
export function scopeLabel(scope: AdminScope, locations: ScopedLocation[]): string {
  if (scope.mode === "global") return "All locations";
  if (locations.length === 0) return "No location assigned";
  if (locations.length === 1) return locations[0]!.name;
  return `${locations.length} locations`;
}

function toAdminUser(me: MeApiResponse): AdminUser {
  return {
    id: me.user.id,
    name: me.user.name ?? me.user.email.split("@")[0]!,
    email: me.user.email,
    phone: me.user.phone || undefined,
    role: mapRole(me.user.roleKey || me.user.role),
    permissions: Array.isArray(me.permissions) ? me.permissions : [],
    scope: scopeLabel(me.scope, me.locations),
    locationScope: me.scope,
    locations: me.locations,
    twoFactorEnabled: false,
    status: "active",
    uniqueId: me.user.uniqueId || undefined,
  };
}

export const realAuthService: AuthService = {
  async login({ email, password }: LoginRequest): Promise<LoginResult> {
    // No role is sent: the server authenticates against the role the account holds. Letting the
    // user name their own role at sign-in made it a self-service claim.
    await api.post<LoginApiResponse>("/api/v1/admin/auth/login", { email, password });

    // Role, permissions and location scope come from the signed token via /me rather than from
    // the login response, so they cannot be edited client-side.
    return { requiresOtp: false, email, user: await this.fetchMe() };
  },

  async fetchMe(): Promise<AdminUser> {
    const me = await api.get<MeApiResponse>("/api/v1/admin/auth/me");
    return toAdminUser(me);
  },

  async sendOtp(phone: string): Promise<OtpChallenge> {
    const res = await api.post<Omit<OtpChallenge, "receivedAt">>("/api/v1/admin/auth/otp/send", { phone });
    return { ...res, receivedAt: Date.now() };
  },

  async verifyOtp(challengeId: string, code: string): Promise<AdminUser> {
    await api.post<LoginApiResponse>("/api/v1/admin/auth/otp/verify", { challengeId, otp: code });
    return this.fetchMe();
  },

  async resendOtp(challengeId: string): Promise<OtpChallenge> {
    const res = await api.post<Omit<OtpChallenge, "receivedAt">>("/api/v1/admin/auth/otp/resend", { challengeId });
    return { ...res, receivedAt: Date.now() };
  },
};
