export type PayoutMethodKind = "bank" | "upi";

export type PayoutMethodStatus = "pending" | "verified" | "rejected";

/** One payout destination (bank account or UPI ID) submitted by a picker for review. */
export interface PayoutVerification {
  id: string;
  kind: PayoutMethodKind;
  pickerId: string;
  pickerName: string | null;
  pickerPhone: string | null;
  status: PayoutMethodStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  /** Masked destination, e.g. "HDFC ••7821" or "name@upi". */
  label: string | null;
  fields: Array<{ label: string; value: string }>;
}

export interface PayoutVerificationPage {
  items: PayoutVerification[];
  total: number;
  pendingTotal: number;
  page: number;
  limit: number;
}
