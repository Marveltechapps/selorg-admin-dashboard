import { z } from "zod";

export const MAX_WALLET_CREDIT = 10000;

export const customerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters")
    .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Use letters, spaces, dots, apostrophes and hyphens only"),
  email: z.string().trim().max(120).email("Enter a valid email address").or(z.literal("")),
  phoneNumber: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number").or(z.literal("")),
});
export type CustomerProfileValues = z.infer<typeof customerProfileSchema>;

export const walletCreditSchema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, "Enter an amount")
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), "Enter a valid amount (up to 2 decimals)")
    .refine((v) => Number(v) > 0, "Amount must be greater than 0")
    .refine((v) => Number(v) <= MAX_WALLET_CREDIT, `Amount cannot exceed ₹${MAX_WALLET_CREDIT.toLocaleString("en-IN")}`),
  reason: z.string().trim().min(5, "Reason must be at least 5 characters").max(200, "Reason must be at most 200 characters"),
});
export type WalletCreditValues = z.infer<typeof walletCreditSchema>;

export const customerNoteSchema = z.object({
  note: z.string().trim().min(2, "Note must be at least 2 characters").max(1000, "Note must be at most 1000 characters"),
});
export type CustomerNoteValues = z.infer<typeof customerNoteSchema>;

export const blockReasonSchema = z.object({
  reason: z.string().trim().min(5, "Reason must be at least 5 characters").max(300, "Reason must be at most 300 characters"),
});
