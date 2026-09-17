import type { PayoutMethodStatus, PayoutVerification, PayoutVerificationPage } from "@/types/payout";

export interface PayoutVerificationService {
  list(filters?: { status?: PayoutMethodStatus; search?: string }): Promise<PayoutVerificationPage>;
  review(input: {
    item: PayoutVerification;
    decision: Exclude<PayoutMethodStatus, "pending">;
    rejectionReason?: string;
  }): Promise<PayoutVerification>;
}
