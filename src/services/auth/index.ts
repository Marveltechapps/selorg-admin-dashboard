import { realAuthService } from "@/services/auth/authService.real";
import type { AuthService } from "@/services/auth/authService";

export const authService: AuthService = realAuthService;
