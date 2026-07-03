"use client";

import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import { authClient } from "@/lib/auth/client";
import type { ReauthenticatePasswordState, ReauthenticatePasswordResult } from "../../types/password-settings.types";
import { reauthenticatePasswordSchema, type ReauthenticatePasswordInput } from "../../schemas/reauthenticate-password-settings.schema";

const reauthenticatePasswordAction = async ( _: ReauthenticatePasswordState, formData: FormData ): Promise<ReauthenticatePasswordState> => {

  const data = Object.fromEntries(formData);
  const values: Partial<ReauthenticatePasswordInput> = {
    email: String(data.email ?? ""),
    password: String(data.password ?? ""),
  };
  const parsed = reauthenticatePasswordSchema.safeParse(data);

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

    const result: ReauthenticatePasswordResult = {
      twoFactorRedirect: authData !== null && "twoFactorRedirect" in authData && authData.twoFactorRedirect === true,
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

export { reauthenticatePasswordAction };
