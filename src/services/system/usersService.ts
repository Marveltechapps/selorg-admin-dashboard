import type { SystemUser, UserAccessList, UserActivityEvent } from "@/types/system";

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

export interface AdminUserUpdate {
  name: string;
  department: string;
}

/** A user's location assignment as stored on the backend (the source of their data scope). */
export interface UserLocationAccess {
  /** Stored login role, e.g. `admin`, `rider`, `darkstore`, `warehouse`, `stall_manager`. */
  role: string;
  assignedStores: string[];
  primaryStoreId: string;
  /** Operations Admin / Rider Manager only: confined to the assignment when true. */
  restrictToAssignment: boolean;
}

export interface UserLocationAccessUpdate {
  assignedStores: string[];
  primaryStoreId: string;
  restrictToAssignment: boolean;
}

export interface PasswordResetResult {
  emailSent: boolean;
  /** Only returned when the reset was not emailed. */
  newPassword?: string;
}

export interface UsersService {
  list(): Promise<SystemUser[]>;
  setActive(id: string, active: boolean): Promise<SystemUser>;
  remove(id: string): Promise<void>;
  create(input: AdminUserInput): Promise<SystemUser>;
  update(id: string, input: AdminUserUpdate): Promise<SystemUser>;
  /** `roleKey` is a registry key such as `catalog_manager`. */
  assignRole(id: string, roleKey: string): Promise<SystemUser>;
  resetPassword(id: string): Promise<PasswordResetResult>;
  sendOtp(email: string, name?: string): Promise<OtpSentResult>;
  verifyOtp(email: string, otp: string, verificationRequestId: string): Promise<OtpVerifiedResult>;
  getAccess(id: string): Promise<UserLocationAccess>;
  /** Every module and action the user's role grants. */
  getAccessList(id: string): Promise<UserAccessList>;
  /** Recent audit events by the user or on their account, newest first. */
  getActivity(id: string, limit?: number): Promise<UserActivityEvent[]>;
  /** Saving ends the user's open sessions (their scope is signed into the token). */
  updateAccess(id: string, input: UserLocationAccessUpdate): Promise<void>;
}
