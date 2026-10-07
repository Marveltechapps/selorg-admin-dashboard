import { api } from "@/lib/apiClient";
import type { WorkerKind } from "@/types/workforce";

/** Mirrors `PayrollBreakdown` from selorg-service (src/modules/payroll). All values are computed server-side. */
export interface PayrollRow {
  userId: string;
  name: string;
  phone: string | null;
  store: string | null;
  workforce: WorkerKind;
  month: string;
  monthClosed: boolean;
  salary: number;
  standardDays: number;
  weeklyOffs: number;
  eligibleDays: number;
  presentDays: number;
  halfDays: number;
  absentDays: number;
  leaveDays: number;
  earnedDays: number;
  unpaidDays: number;
  dayRate: number;
  baseEarned: number;
  attendanceDeduction: number;
  otMinutes: number;
  otHours: number;
  otEarned: number;
  deliveries: number;
  deliveryEarnings: number;
  incentives: number;
  ruleDeductions: number;
  adjustments: Array<{ label: string; amount: number; byName?: string | null; at: string }>;
  adjustmentsTotal: number;
  deductions: number;
  earned: number;
  approved: number;
  credited: number;
  payable: number;
  status: "draft" | "approved" | "credited";
  needsReapproval: boolean;
  approvedAt: string | null;
  approvedByName: string | null;
  creditedAt: string | null;
  rules: { salary: string | null; overtime: string | null; incentive: string | null; deduction: string | null };
}

export interface PayrollList {
  month: string;
  rows: PayrollRow[];
  totals: {
    people: number;
    earned: number;
    baseEarned: number;
    otEarned: number;
    deductions: number;
    approved: number;
    credited: number;
    payable: number;
    pendingApproval: number;
  };
}

const BASE = "/api/v1/admin/workforce/payroll";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const unwrap = <T,>(res: any): T => (res && typeof res === "object" && "data" in res ? res.data : res) as T;

export const payrollService = {
  async list(kind: WorkerKind, month: string, q?: string): Promise<PayrollList> {
    return unwrap<PayrollList>(await api.get<unknown>(`${BASE}/${kind}`, { month, ...(q ? { q } : {}) }));
  },
  async approve(kind: WorkerKind, userId: string, month: string): Promise<PayrollRow> {
    return unwrap<PayrollRow>(await api.post<unknown>(`${BASE}/${kind}/${userId}/approve`, { month }));
  },
  async credit(kind: WorkerKind, userId: string, month: string): Promise<PayrollRow> {
    return unwrap<PayrollRow>(await api.post<unknown>(`${BASE}/${kind}/${userId}/credit`, { month }));
  },
  async adjust(kind: WorkerKind, userId: string, month: string, label: string, amount: number): Promise<PayrollRow> {
    return unwrap<PayrollRow>(await api.post<unknown>(`${BASE}/${kind}/${userId}/adjustments`, { month, label, amount }));
  },
};
