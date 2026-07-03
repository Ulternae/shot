"use client";

import { createValidationErrorState } from "@/lib/forms/form-action-state";
import { setPasswordSchema, type SetPasswordInput } from "../../schemas/password-settings.schema";
import type { SetPasswordState } from "../../types/password-settings.types";
import { setPasswordServerAction } from "./set-password.server";

const setPasswordAction = async (_: SetPasswordState, formData: FormData): Promise<SetPasswordState> => {
  const data = Object.fromEntries(formData);
  const values: Partial<SetPasswordInput> = {
    newPassword: String(data.newPassword ?? ""),
    confirmPassword: String(data.confirmPassword ?? ""),
  };
  const parsed = setPasswordSchema.safeParse(data);

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  return setPasswordServerAction({ data: parsed.data, values });
};

export { setPasswordAction };
