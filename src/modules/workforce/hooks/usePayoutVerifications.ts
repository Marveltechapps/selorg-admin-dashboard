import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { payoutVerificationService } from "@/services/payoutVerification";
import type { PayoutMethodStatus, PayoutVerification } from "@/types/payout";

const KEY = ["payout-verifications"];

export function usePayoutVerifications() {
  return useQuery({ queryKey: KEY, queryFn: () => payoutVerificationService.list() });
}

export function useReviewPayoutMethod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      item: PayoutVerification;
      decision: Exclude<PayoutMethodStatus, "pending">;
      rejectionReason?: string;
    }) => payoutVerificationService.review(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
