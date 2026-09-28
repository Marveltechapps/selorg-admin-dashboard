import { z } from "zod";

// No `role` field: the server authenticates against the role the account holds. Asking the user
// to pick a role at sign-in turned it into a self-service privilege claim.
export const loginSchema = z.object({
  email: z.string().min(1, "Work email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export type OtpFormValues = z.infer<typeof otpSchema>;
