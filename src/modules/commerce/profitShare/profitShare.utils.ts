/** Pure helpers for the Sodakku profit share panel. */

export interface PayoutAccount {
  method: "upi" | "bank";
  accountHolderName: string;
  upiId: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
}

export const rupees = (n: number) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function payoutText(a: PayoutAccount | null): string {
  if (!a) return "";
  return a.method === "upi" ? `UPI ${a.upiId}` : `${a.bankName || "Bank"} A/c ${a.accountNumber} · IFSC ${a.ifsc}`;
}

/** 5–10 with at most two decimals; returns an error message or "". */
export function percentError(raw: string, min = 5, max = 10): string {
  const n = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(n)) return "Enter a number";
  if (n < min || n > max) return `Must be between ${min}% and ${max}%`;
  if (Math.round(n * 100) !== n * 100) return "Use at most two decimals";
  return "";
}
