import { api } from "@/lib/apiClient";
import type { AdminUser, Role } from "@/types/auth";
import type { AuthService, LoginRequest, LoginResult } from "@/services/auth/authService";

interface LoginApiResponse {
  token: string;
  user: {
    id?: string;
    _id?: string;
    name?: string;
    email: string;
    role: string;
    permissions?: string[];
    assignedStores?: string[];
    primaryStoreId?: string;
  };
}

function mapRole(role: string): Role {
  const map: Record<string, Role> = {
    super_admin: "Super Admin",
    superadmin: "Super Admin",
    "Super Admin": "Super Admin",
    admin: "Super Admin",
    Admin: "Super Admin",
    "Operations Admin": "Operations Admin",
    operations_admin: "Operations Admin",
    "Warehouse Manager": "Warehouse Manager",
    warehouse_manager: "Warehouse Manager",
    "Dark Store Manager": "Dark Store Manager",
    dark_store_manager: "Dark Store Manager",
    "Rider Manager": "Rider Manager",
    rider_manager: "Rider Manager",
    "Customer Support": "Customer Support",
    customer_support: "Customer Support",
    "Finance Admin": "Finance Admin",
    finance_admin: "Finance Admin",
    "Catalog Manager": "Catalog Manager",
    catalog_manager: "Catalog Manager",
  };
  return (map[role] as Role) ?? "Super Admin";
}

export const realAuthService: AuthService = {
  async login({ email, password, role }: LoginRequest): Promise<LoginResult> {
    const result = await api.post<LoginApiResponse>("/api/v1/admin/auth/login", {
      email,
      password,
      role: role.toLowerCase().replace(/ /g, "_"),
    });
    // Token is set as HttpOnly cookie by the server — no manual storage needed
    const userId = String(result.user._id ?? result.user.id ?? "");
    const adminUser: AdminUser = {
      id: userId,
      name: result.user.name ?? email.split("@")[0],
      email: result.user.email,
      role: mapRole(result.user.role),
      scope: "All",
      twoFactorEnabled: false,
      status: "active",
    };
    return { requiresOtp: false, email, user: adminUser };
  },

  async verifyOtp(_email: string, _code: string, _role: Role): Promise<AdminUser> {
    throw new Error("Session expired. Please login again.");
  },

  async resendOtp(_email: string): Promise<void> {
    // Backend does not support admin OTP; no-op
  },
};
