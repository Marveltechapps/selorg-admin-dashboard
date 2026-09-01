import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AdminUser, Role } from "@/types/auth";
import { removeToken } from "@/lib/apiClient";

interface SessionState {
  user: AdminUser | null;
  role: Role | null;
  isAuthenticated: boolean;
  pendingOtpEmail: string | null;
  pendingOtpRole: Role | null;
  login: (user: AdminUser) => void;
  requireOtp: (email: string, role: Role) => void;
  completeOtp: (user: AdminUser) => void;
  setRole: (role: Role) => void;
  logout: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      isAuthenticated: false,
      pendingOtpEmail: null,
      pendingOtpRole: null,
      login: (user) =>
        set({ user, role: user.role, isAuthenticated: true, pendingOtpEmail: null, pendingOtpRole: null }),
      requireOtp: (email, role) => set({ pendingOtpEmail: email, pendingOtpRole: role }),
      completeOtp: (user) =>
        set({ user, role: user.role, isAuthenticated: true, pendingOtpEmail: null, pendingOtpRole: null }),
      setRole: (role) =>
        set((s) => (s.user ? { role, user: { ...s.user, role } } : { role })),
      logout: () => {
        removeToken();
        set({
          user: null,
          role: null,
          isAuthenticated: false,
          pendingOtpEmail: null,
          pendingOtpRole: null,
        });
      },
    }),
    { name: "selorg-admin-session" }
  )
);
