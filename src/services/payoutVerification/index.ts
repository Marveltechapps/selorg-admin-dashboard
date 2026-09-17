import { mockPayoutVerificationService } from "@/services/payoutVerification/payoutVerificationService.mock";
import { realPayoutVerificationService } from "@/services/payoutVerification/payoutVerificationService.real";
import type { PayoutVerificationService } from "@/services/payoutVerification/payoutVerificationService";

const USE_MOCKS = import.meta.env["VITE_USE_MOCKS"] === "true";

export const payoutVerificationService: PayoutVerificationService = USE_MOCKS
  ? mockPayoutVerificationService
  : realPayoutVerificationService;
