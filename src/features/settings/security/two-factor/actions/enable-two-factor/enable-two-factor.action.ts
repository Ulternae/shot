"use client";

import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import { enableTwoFactorSchema, type EnableTwoFactorInput } from "../../schemas/two-factor-settings.schema";
import type { EnableTwoFactorState } from "../../types/two-factor-settings.types";

const enableTwoFactorAction = async (_: EnableTwoFactorState, formData: FormData): Promise<EnableTwoFactorState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<EnableTwoFactorInput> = {
    password: String(data.password ?? ""),
  };
  const parsed = enableTwoFactorSchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { data: result, error } = await authClient.twoFactor.enable({
      issuer: "Shot",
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
        totpURI: result?.totpURI ?? "",
      },
    );
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { enableTwoFactorAction };
