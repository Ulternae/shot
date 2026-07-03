import { z } from "zod";

const enableTwoFactorSchema = z.object({
  password: z.string().min(1, "MISSING_FIELD"),
});

const verifyEnableTwoFactorSchema = z.object({
  totpCode: z.string().length(6, "INVALID_CODE"),
});

const disableTwoFactorSchema = z.object({
  password: z.string().min(1, "MISSING_FIELD"),
});

const refreshBackupCodesSchema = z.object({
  password: z.string().min(1, "MISSING_FIELD"),
});

export {
  disableTwoFactorSchema,
  enableTwoFactorSchema,
  refreshBackupCodesSchema,
  verifyEnableTwoFactorSchema,
};
export type DisableTwoFactorInput = z.infer<typeof disableTwoFactorSchema>;
export type EnableTwoFactorInput = z.infer<typeof enableTwoFactorSchema>;
export type RefreshBackupCodesInput = z.infer<typeof refreshBackupCodesSchema>;
export type VerifyEnableTwoFactorInput = z.infer<typeof verifyEnableTwoFactorSchema>;
