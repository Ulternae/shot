"use client";

import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import {
  confirmIdentitySchema,
  type ConfirmIdentityInput,
} from "../../schemas/confirm-identity.schema";
import type {
  ConfirmIdentityResult,
  ConfirmIdentityState,
} from "../../types/confirm-identity.types";

const confirmIdentityAction = async (
  _: ConfirmIdentityState,
  formData: FormData,
): Promise<ConfirmIdentityState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<ConfirmIdentityInput> = {
    email: String(data.email ?? ""),
    password: String(data.password ?? ""),
  };
  const parsed = confirmIdentitySchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { data: authData, error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return createFormErrorState(values, extractErrorCode(error));
    }

    const result: ConfirmIdentityResult = {
      twoFactorRedirect:
        authData !== null &&
        "twoFactorRedirect" in authData &&
        authData.twoFactorRedirect === true,
    };

    return createSuccessFormState(
      {
        email: parsed.data.email,
        password: "",
      },
      result,
    );
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { confirmIdentityAction };
