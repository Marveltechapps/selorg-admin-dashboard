import type { EscalationTarget, ExceptionCase, ExceptionOwner, ExceptionResolution } from "@/types/monitoring";

export interface ExceptionsService {
  list(): Promise<ExceptionCase[]>;
  /** Exception Centre users an exception can be assigned to. */
  owners(): Promise<ExceptionOwner[]>;
  acknowledge(id: string, note?: string): Promise<ExceptionCase>;
  assignOwner(id: string, ownerId: string): Promise<ExceptionCase>;
  resolve(id: string, resolution: ExceptionResolution, note: string): Promise<ExceptionCase>;
  escalate(id: string, escalateTo: EscalationTarget, reason: string): Promise<ExceptionCase>;
}
