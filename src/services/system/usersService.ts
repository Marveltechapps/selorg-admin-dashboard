import type { SystemUser } from "@/types/system";

export interface AdminUserInput {
  name: string;
  email: string;
  password: string;
  department?: string;
  roleId?: string;
  emailVerifiedToken?: string;
}

export interface OtpSentResult {
  verificationRequestId: string;
  expiresAt: string;
  devOtp?: string;
}

export interface OtpVerifiedResult {
  emailVerifiedToken: string;
  email: string;
}

export interface UsersService {
  list(): Promise<SystemUser[]>;
  setActive(id: string, active: boolean): Promise<SystemUser>;
  create(input: AdminUserInput): Promise<SystemUser>;
  sendOtp(email: string): Promise<OtpSentResult>;
  verifyOtp(email: string, otp: string, verificationRequestId: string): Promise<OtpVerifiedResult>;
}
