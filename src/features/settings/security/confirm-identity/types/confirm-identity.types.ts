import type { FormActionState } from "@/lib/forms/form-action-state";
import type { ConfirmIdentityInput } from "../schemas/confirm-identity.schema";

const CONFIRM_IDENTITY_STEP = {
  PASSWORD: "password",
  TWO_FACTOR: "two_factor",
} as const;

type ConfirmIdentityStep =
  (typeof CONFIRM_IDENTITY_STEP)[keyof typeof CONFIRM_IDENTITY_STEP];

type ConfirmIdentityResult = {
  twoFactorRedirect: boolean;
};

type ConfirmIdentityState = FormActionState<
  ConfirmIdentityInput,
  ConfirmIdentityResult
>;

export { CONFIRM_IDENTITY_STEP };
export type {
  ConfirmIdentityInput,
  ConfirmIdentityResult,
  ConfirmIdentityState,
  ConfirmIdentityStep,
};
