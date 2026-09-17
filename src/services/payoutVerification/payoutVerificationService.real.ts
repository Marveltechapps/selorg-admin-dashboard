import { api } from "@/lib/apiClient";
import type { PayoutVerification, PayoutVerificationPage } from "@/types/payout";
import type { PayoutVerificationService } from "@/services/payoutVerification/payoutVerificationService";

const BASE = "/api/v1/admin/picker";

export const realPayoutVerificationService: PayoutVerificationService = {
  async list(filters = {}): Promise<PayoutVerificationPage> {
    const res = await api.get<PayoutVerificationPage>(`${BASE}/payout-verifications`, {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search ? { search: filters.search } : {}),
      limit: 200,
    });
    return {
      items: res?.items ?? [],
      total: res?.total ?? 0,
      pendingTotal: res?.pendingTotal ?? 0,
      page: res?.page ?? 1,
      limit: res?.limit ?? 200,
    };
  },

  async review({ item, decision, rejectionReason }): Promise<PayoutVerification> {
    const path =
      item.kind === "bank"
        ? `${BASE}/pickers/${item.pickerId}/bank/${item.id}/review`
        : `${BASE}/pickers/${item.pickerId}/upi/review`;
    const res = await api.patch<{ status: string; rejectionReason: string | null; reviewedAt: string | null }>(path, {
      status: decision,
      ...(rejectionReason ? { rejectionReason } : {}),
    });
    return {
      ...item,
      status: decision,
      rejectionReason: res?.rejectionReason ?? rejectionReason ?? null,
      reviewedAt: res?.reviewedAt ?? new Date().toISOString(),
    };
  },
};
