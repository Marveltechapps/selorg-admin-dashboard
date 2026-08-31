import { mockAuthService } from "@/services/auth/authService.mock";
import type { AuthService } from "@/services/auth/authService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const authService: AuthService = USE_MOCKS
  ? mockAuthService
  : (() => {
      throw new Error("No real backend configured yet — set VITE_USE_MOCKS=true.");
    })();
