import type { SystemUser } from "@/types/system";

export interface AdminUserInput {
  name: string;
  email: string;
  password: string;
  department?: string;
  roleId?: string;
  emailVerifiedToken?: string;
  assignedStores?: string[];
  primaryStoreId?: string;
  stallId?: string;
}

export interface OtpSentResult {
  verificationRequestId: string;
  expiresAt: string;
  /** Mailbox that received the code — the person creating the user. */
  sentTo?: string;
  devOtp?: string;
}

export interface OtpVerifiedResult {
  emailVerifiedToken: string;
  email: string;
}

export interface UsersService {
  list(): Promise<SystemUser[]>;
  setActive(id: string, active: boolean): Promise<SystemUser>;
  remove(id: string): Promise<void>;
  create(input: AdminUserInput): Promise<SystemUser>;
  sendOtp(email: string, name?: string): Promise<OtpSentResult>;
  verifyOtp(email: string, otp: string, verificationRequestId: string): Promise<OtpVerifiedResult>;
}
