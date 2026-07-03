"use client";

import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import {
  refreshBackupCodesSchema,
  type RefreshBackupCodesInput,
} from "../../schemas/two-factor-settings.schema";
import type { RefreshBackupCodesState } from "../../types/two-factor-settings.types";

const refreshBackupCodesAction = async (
  _: RefreshBackupCodesState,
  formData: FormData,
): Promise<RefreshBackupCodesState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<RefreshBackupCodesInput> = {
    password: String(data.password ?? ""),
  };
  const parsed = refreshBackupCodesSchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { data: result, error } = await authClient.twoFactor.generateBackupCodes({
      password: parsed.data.password,
    });

    if (error) {
      return createFormErrorState(values, extractErrorCode(error));
    }

    return createSuccessFormState(
      {
        password: "",
      },
      {
        backupCodes: result?.backupCodes ?? [],
      },
    );
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { refreshBackupCodesAction };
