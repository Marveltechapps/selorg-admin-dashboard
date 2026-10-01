import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AdminScope, AdminUser, Role } from "@/types/auth";
import { api, removeToken } from "@/lib/apiClient";
import { queryClient } from "@/lib/queryClient";
import { authService } from "@/services/auth";

/** A user with no location scope yet — treated as "no access" until /me says otherwise. */
const EMPTY_SCOPE: AdminScope = {
  mode: "location",
  types: [],
  warehouseKeys: [],
  storeIds: [],
  primary: null,
};

const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 1 day — matches cookie maxAge

interface SessionState {
  user: AdminUser | null;
  role: Role | null;
  /** Server-issued grants (`<module>.<action>`, `<module>.*`, `*`); mirrors `user.permissions`. */
  permissions: string[];
  /** The enforced location boundary; mirrors `user.locationScope`. */
  scope: AdminScope;
  isAuthenticated: boolean;
  loginExpiry: number | null;
  pendingOtpEmail: string | null;
  pendingOtpRole: Role | null;
  login: (user: AdminUser) => void;
  requireOtp: (email: string, role: Role) => void;
  completeOtp: (user: AdminUser) => void;
  setRole: (role: Role) => void;
  logout: () => void;
  isSessionValid: () => boolean;
  /**
   * Re-read role, permissions and scope from the server. Called on app mount so a persisted
   * session cannot keep a role or scope the server no longer grants — the store is in
   * localStorage, which the user can edit.
   */
  refresh: () => Promise<void>;
}

function signedIn(user: AdminUser) {
  return {
    user,
    role: user.role,
    permissions: user.permissions ?? [],
    scope: user.locationScope ?? EMPTY_SCOPE,
    isAuthenticated: true,
    loginExpiry: Date.now() + SESSION_TTL_MS,
    pendingOtpEmail: null,
    pendingOtpRole: null,
  };
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      user: null as AdminUser | null,
      role: null as Role | null,
      permissions: [] as string[],
      scope: EMPTY_SCOPE,
      isAuthenticated: false,
      loginExpiry: null as number | null,
      pendingOtpEmail: null as string | null,
      pendingOtpRole: null as Role | null,
      login: (user) => {
        // Responses cached for a previous account must never render for this one.
        queryClient.clear();
        set(signedIn(user));
      },
      requireOtp: (email, role) => set({ pendingOtpEmail: email, pendingOtpRole: role }),
      completeOtp: (user) => {
        queryClient.clear();
        set(signedIn(user));
      },
      setRole: (role) =>
        set((s) => (s.user ? { role, user: { ...s.user, role } } : { role })),
      logout: () => {
        // Clear legacy localStorage token and tell backend to revoke cookie
        removeToken();
        api.post("/api/v1/admin/auth/logout").catch(() => undefined);
        queryClient.cancelQueries().catch(() => undefined);
        queryClient.clear();
        set({
          user: null,
          role: null,
          permissions: [],
          scope: EMPTY_SCOPE,
          isAuthenticated: false,
          loginExpiry: null,
          pendingOtpEmail: null,
          pendingOtpRole: null,
        });
      },
      // Uses the initializer's own `get` rather than `useSessionStore.getState()`: referencing
      // the store inside its own initializer made its type implicitly `any`, which silently
      // turned every `useSessionStore((s) => ...)` selector across the app into an untyped call.
      isSessionValid: (): boolean => {
        const { isAuthenticated, loginExpiry } = get();
        return isAuthenticated && loginExpiry !== null && Date.now() < loginExpiry;
      },
      refresh: async (): Promise<void> => {
        if (!get().isAuthenticated) return;
        try {
          const user = await authService.fetchMe();
          set({ user, role: user.role, permissions: user.permissions ?? [], scope: user.locationScope ?? EMPTY_SCOPE });
        } catch {
          // A failed /me means the session is gone or the role is no longer recognised.
          get().logout();
        }
      },
    }),
    { name: "selorg-admin-session" }
  )
);
