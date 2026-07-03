import type { FormActionState } from "@/lib/forms/form-action-state";
import type { SetPasswordInput, UpdatePasswordInput } from "../schemas/password-settings.schema";
import type { ReauthenticatePasswordInput } from "../schemas/reauthenticate-password-settings.schema";

type ReauthenticatePasswordResult = {
  twoFactorRedirect: boolean;
};

type ReauthenticatePasswordState = FormActionState<ReauthenticatePasswordInput, ReauthenticatePasswordResult>;
type SetPasswordState = FormActionState<SetPasswordInput>;
type UpdatePasswordState = FormActionState<UpdatePasswordInput>;

export type {
  ReauthenticatePasswordResult,
  ReauthenticatePasswordState,
  SetPasswordState,
  UpdatePasswordState,
};
