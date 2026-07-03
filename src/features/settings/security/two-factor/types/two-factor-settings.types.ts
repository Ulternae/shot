import type { FormActionState } from "@/lib/forms/form-action-state";
import type {
  DisableTwoFactorInput,
  EnableTwoFactorInput,
  RefreshBackupCodesInput,
  VerifyEnableTwoFactorInput,
} from "../schemas/two-factor-settings.schema";

interface TwoFactorSetupData {
  backupCodes: string[];
  totpURI: string;
}

interface BackupCodesData {
  backupCodes: string[];
}

type DisableTwoFactorState = FormActionState<DisableTwoFactorInput>;
type EnableTwoFactorState = FormActionState<EnableTwoFactorInput, TwoFactorSetupData>;
type RefreshBackupCodesState = FormActionState<RefreshBackupCodesInput, BackupCodesData>;
type VerifyEnableTwoFactorState = FormActionState<VerifyEnableTwoFactorInput>;

export type {
  BackupCodesData,
  DisableTwoFactorState,
  EnableTwoFactorState,
  RefreshBackupCodesState,
  TwoFactorSetupData,
  VerifyEnableTwoFactorState,
};
