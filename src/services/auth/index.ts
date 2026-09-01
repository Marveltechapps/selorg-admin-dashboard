import { mockAuthService } from "@/services/auth/authService.mock";
import { realAuthService } from "@/services/auth/authService.real";
import type { AuthService } from "@/services/auth/authService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] !== "false";

export const authService: AuthService = USE_MOCKS ? mockAuthService : realAuthService;
