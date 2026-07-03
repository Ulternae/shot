"use client";

import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import {
  verifyEnableTwoFactorSchema,
  type VerifyEnableTwoFactorInput,
} from "../../schemas/two-factor-settings.schema";
import type { VerifyEnableTwoFactorState } from "../../types/two-factor-settings.types";

const verifyEnableTwoFactorAction = async (
  _: VerifyEnableTwoFactorState,
  formData: FormData,
): Promise<VerifyEnableTwoFactorState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<VerifyEnableTwoFactorInput> = {
    totpCode: String(data.totpCode ?? ""),
  };
  const parsed = verifyEnableTwoFactorSchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { error } = await authClient.twoFactor.verifyTotp({
      code: parsed.data.totpCode,
    });

    if (error) {
      return createFormErrorState(values, extractErrorCode(error));
    }

    return createSuccessFormState({
      totpCode: "",
    });
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { verifyEnableTwoFactorAction };
