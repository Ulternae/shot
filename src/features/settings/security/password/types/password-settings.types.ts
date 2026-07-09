import type { FormActionState } from "@/lib/forms/form-action-state";
import type { SetPasswordInput, UpdatePasswordInput } from "../schemas/password-settings.schema";
import type {
  ConfirmIdentityResult,
  ConfirmIdentityState,
} from "../../confirm-identity/types/confirm-identity.types";

type ReauthenticatePasswordResult = ConfirmIdentityResult;
type ReauthenticatePasswordState = ConfirmIdentityState;
type SetPasswordState = FormActionState<SetPasswordInput>;
type UpdatePasswordState = FormActionState<UpdatePasswordInput>;

export type {
  ReauthenticatePasswordResult,
  ReauthenticatePasswordState,
  SetPasswordState,
  UpdatePasswordState,
};
