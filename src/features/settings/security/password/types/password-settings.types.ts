import type { FormActionState } from "@/lib/forms/form-action-state";
import type { SetPasswordInput, UpdatePasswordInput } from "../schemas/password-settings.schema";

type SetPasswordState = FormActionState<SetPasswordInput>;
type UpdatePasswordState = FormActionState<UpdatePasswordInput>;

export type { SetPasswordState, UpdatePasswordState };
