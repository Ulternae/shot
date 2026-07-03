import { z } from "zod";

const setPasswordSchema = z.object({
  newPassword: z.string().min(8),
  confirmPassword: z.string().min(8),
}).refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
  path: ["confirmPassword"],
  message: "PASSWORDS_DO_NOT_MATCH",
});

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(8),
  newPassword: z.string().min(8),
  confirmPassword: z.string().min(8),
  revokeOtherSessions: z.string().optional(),
}).refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
  path: ["confirmPassword"],
  message: "PASSWORDS_DO_NOT_MATCH",
}).refine(({ currentPassword, newPassword }) => currentPassword !== newPassword, {
  path: ["newPassword"],
  message: "PASSWORD_MUST_BE_DIFFERENT",
});

export { setPasswordSchema, updatePasswordSchema };
export type SetPasswordInput = z.infer<typeof setPasswordSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
