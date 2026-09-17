import { createMockTable, mockDelay, MockApiError } from "@/services/mockDb";
import type { PayoutVerification } from "@/types/payout";
import type { PayoutVerificationService } from "@/services/payoutVerification/payoutVerificationService";

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

const SEED: PayoutVerification[] = [
  {
    id: "bank-1",
    kind: "bank",
    pickerId: "pk-1",
    pickerName: "Dinesh Subramanian",
    pickerPhone: "+91 98407 21134",
    status: "pending",
    submittedAt: daysAgo(1),
    reviewedAt: null,
    rejectionReason: null,
    label: "HDFC ••7821",
    fields: [
      { label: "Account holder", value: "Dinesh Subramanian" },
      { label: "Bank", value: "HDFC Bank" },
      { label: "Account number", value: "••••••••7821" },
      { label: "IFSC", value: "HDFC0001234" },
      { label: "Primary", value: "Yes" },
    ],
  },
  {
    id: "pk-1",
    kind: "upi",
    pickerId: "pk-1",
    pickerName: "Dinesh Subramanian",
    pickerPhone: "+91 98407 21134",
    status: "pending",
    submittedAt: daysAgo(1),
    reviewedAt: null,
    rejectionReason: null,
    label: "dinesh@okhdfcbank",
    fields: [{ label: "UPI ID", value: "dinesh@okhdfcbank" }],
  },
  {
    id: "bank-2",
    kind: "bank",
    pickerId: "pk-2",
    pickerName: "Lakshmi Narayanan",
    pickerPhone: "+91 90031 55208",
    status: "verified",
    submittedAt: daysAgo(6),
    reviewedAt: daysAgo(5),
    rejectionReason: null,
    label: "ICICI ••3390",
    fields: [
      { label: "Account holder", value: "Lakshmi Narayanan" },
      { label: "Bank", value: "ICICI Bank" },
      { label: "Account number", value: "••••••••3390" },
      { label: "IFSC", value: "ICIC0000456" },
      { label: "Primary", value: "Yes" },
    ],
  },
  {
    id: "bank-3",
    kind: "bank",
    pickerId: "pk-3",
    pickerName: "Anitha Raj",
    pickerPhone: "+91 99625 40712",
    status: "rejected",
    submittedAt: daysAgo(9),
    reviewedAt: daysAgo(8),
    rejectionReason: "Account holder name does not match the Aadhaar on file",
    label: "SBI ••1102",
    fields: [
      { label: "Account holder", value: "A Raj" },
      { label: "Bank", value: "State Bank of India" },
      { label: "Account number", value: "••••••••1102" },
      { label: "IFSC", value: "SBIN0007788" },
      { label: "Primary", value: "Yes" },
    ],
  },
];

const table = createMockTable<PayoutVerification>("selorg.payoutVerifications", SEED);

export const mockPayoutVerificationService: PayoutVerificationService = {
  async list(filters = {}) {
    await mockDelay();
    const rows = table.all();
    const search = filters.search?.trim().toLowerCase();
    const items = rows.filter((r) => {
      if (filters.status && r.status !== filters.status) return false;
      if (!search) return true;
      return `${r.pickerName ?? ""} ${r.pickerPhone ?? ""} ${r.label ?? ""}`.toLowerCase().includes(search);
    });
    return {
      items,
      total: items.length,
      pendingTotal: rows.filter((r) => r.status === "pending").length,
      page: 1,
      limit: 200,
    };
  },

  async review({ item, decision, rejectionReason }) {
    await mockDelay(300);
    let updated: PayoutVerification | undefined;
    table.update((rows) =>
      rows.map((r) => {
        if (r.id !== item.id || r.kind !== item.kind) return r;
        updated = {
          ...r,
          status: decision,
          rejectionReason: decision === "rejected" ? rejectionReason ?? null : null,
          reviewedAt: new Date().toISOString(),
        };
        return updated;
      })
    );
    if (!updated) throw new MockApiError(`Payout method ${item.id} not found`);
    return updated;
  },
};
