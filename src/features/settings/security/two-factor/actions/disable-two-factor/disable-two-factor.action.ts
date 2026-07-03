"use client";

import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import { disableTwoFactorSchema, type DisableTwoFactorInput } from "../../schemas/two-factor-settings.schema";
import type { DisableTwoFactorState } from "../../types/two-factor-settings.types";

const disableTwoFactorAction = async (_: DisableTwoFactorState, formData: FormData): Promise<DisableTwoFactorState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<DisableTwoFactorInput> = {
    password: String(data.password ?? ""),
  };
  const parsed = disableTwoFactorSchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { error } = await authClient.twoFactor.disable({
      password: parsed.data.password,
    });

    if (error) {
      return createFormErrorState(values, extractErrorCode(error));
    }

    return createSuccessFormState({
      password: "",
    });
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { disableTwoFactorAction };
