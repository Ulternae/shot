"use client";

import { authClient } from "@/lib/auth/client";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import { updatePasswordSchema, type UpdatePasswordInput } from "../../schemas/password-settings.schema";
import type { UpdatePasswordState } from "../../types/password-settings.types";

const updatePasswordAction = async (_: UpdatePasswordState, formData: FormData): Promise<UpdatePasswordState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<UpdatePasswordInput> = {
    currentPassword: String(data.currentPassword ?? ""),
    newPassword: String(data.newPassword ?? ""),
    confirmPassword: String(data.confirmPassword ?? ""),
    revokeOtherSessions: String(data.revokeOtherSessions ?? ""),
  };
  const parsed = updatePasswordSchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { error } = await authClient.changePassword({
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
      revokeOtherSessions: parsed.data.revokeOtherSessions === "on",
    });

    if (error) {
      return createFormErrorState(values, extractErrorCode(error));
    }

    return createSuccessFormState(values);
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { updatePasswordAction };
