import { z } from "zod";

export const VEHICLE_TYPES = ["bike", "scooter", "ev", "cycle", "auto", "van", "ev_auto"] as const;
export const EMERGENCY_RELATIONS = ["Spouse", "Parent", "Sibling", "Friend"] as const;
export const MAX_ADJUSTMENT = 10000;

const MOBILE = /^[6-9]\d{9}$/;
const NAME = /^[A-Za-z][A-Za-z .'-]*$/;

export const riderProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80).regex(NAME, "Use letters, spaces, dots, apostrophes and hyphens only"),
    email: z.string().trim().max(120).email("Enter a valid email address").or(z.literal("")),
    vehicleType: z.enum(VEHICLE_TYPES, { errorMap: () => ({ message: "Choose a vehicle type" }) }),
    vehicleRegistrationNumber: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}[ -]?\d{1,2}[ -]?[A-Z]{0,3}[ -]?\d{4}$/, "Enter a valid registration, e.g. TN 09 AB 1234")
      .or(z.literal("")),
    emergencyName: z.string().trim().max(80),
    emergencyPhone: z.string().trim(),
    emergencyRelation: z.enum(EMERGENCY_RELATIONS).or(z.literal("")),
  })
  .superRefine((v, ctx) => {
    const anyContact = v.emergencyName || v.emergencyPhone;
    if (!anyContact) return;
    if (v.emergencyName.length < 2 || !NAME.test(v.emergencyName)) {
      ctx.addIssue({ code: "custom", path: ["emergencyName"], message: "Enter the contact's name" });
    }
    if (!MOBILE.test(v.emergencyPhone)) {
      ctx.addIssue({ code: "custom", path: ["emergencyPhone"], message: "Enter a valid 10-digit Indian mobile number" });
    }
  });
export type RiderProfileValues = z.infer<typeof riderProfileSchema>;

export const earningsAdjustmentSchema = z.object({
  type: z.enum(["credit", "debit"]),
  amount: z
    .string()
    .trim()
    .min(1, "Enter an amount")
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), "Enter a valid amount (up to 2 decimals)")
    .refine((v) => Number(v) > 0, "Amount must be greater than 0")
    .refine((v) => Number(v) <= MAX_ADJUSTMENT, `Amount cannot exceed ₹${MAX_ADJUSTMENT.toLocaleString("en-IN")}`),
  reason: z.string().trim().min(5, "Reason must be at least 5 characters").max(200, "Reason must be at most 200 characters"),
});
export type EarningsAdjustmentValues = z.infer<typeof earningsAdjustmentSchema>;
