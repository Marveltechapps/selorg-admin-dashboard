import type { AdminUser, OtpChallenge } from "@/types/auth";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResult {
  requiresOtp: boolean;
  email: string;
  user?: AdminUser;
}

export interface AuthService {
  login(req: LoginRequest): Promise<LoginResult>;
  /** Re-reads identity, permissions and location scope from the server. */
  fetchMe(): Promise<AdminUser>;
  /** Texts a sign-in code to the mobile number on an admin profile. */
  sendOtp(phone: string): Promise<OtpChallenge>;
  /** Signs in with the code; the session cookie is set by the server. */
  verifyOtp(challengeId: string, code: string): Promise<AdminUser>;
  resendOtp(challengeId: string): Promise<OtpChallenge>;
}
