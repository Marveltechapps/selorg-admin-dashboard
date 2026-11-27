import type { WorkforceEarning, WorkerKind } from "@/types/workforce";

export interface EarningsService {
  list(kind: WorkerKind): Promise<WorkforceEarning[]>;
  /** Approves a pending withdrawal. Money stays reserved until a bank reference is recorded. */
  approve(kind: WorkerKind, id: string): Promise<WorkforceEarning>;
  reject(kind: WorkerKind, id: string, reason: string): Promise<WorkforceEarning>;
  /** Marks an approved withdrawal paid only after a real bank or provider reference is supplied. */
  recordTransfer(kind: WorkerKind, id: string, paymentReference: string): Promise<WorkforceEarning>;
}
