import { z } from "zod";

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(72, "New password must be at most 72 characters")
      .regex(/[A-Za-z]/, "New password must contain a letter")
      .regex(/\d/, "New password must contain a number"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from the current password",
    path: ["newPassword"],
  });

export type PasswordFormValues = z.infer<typeof passwordSchema>;

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters")
    .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Name can contain letters, spaces, dots, apostrophes and hyphens only"),
  phone: z
    .string()
    .trim()
    .regex(/^([6-9]\d{9})?$/, "Enter a valid 10-digit Indian mobile number"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
