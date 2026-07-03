"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import { createFormErrorState, createSuccessFormState } from "@/lib/forms/form-action-state";
import type { SetPasswordInput } from "../../schemas/password-settings.schema";
import type { SetPasswordState } from "../../types/password-settings.types";

interface SetPasswordServerActionProps {
  data: SetPasswordInput;
  values: Partial<SetPasswordInput>;
}

const setPasswordServerAction = async ({
  data,
  values,
}: SetPasswordServerActionProps): Promise<SetPasswordState> => {
  try {
    await auth.api.setPassword({
      body: {
        newPassword: data.newPassword,
      },
      headers: await headers(),
    });

    return createSuccessFormState({
      ...values,
      confirmPassword: "",
      newPassword: "",
    });
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { setPasswordServerAction };
