"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { InputPassword } from "@/components/ui/input-password";
import { Switch } from "@/components/ui/switch";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { setPasswordAction } from "../../actions/set-password/set-password.action";
import { updatePasswordAction } from "../../actions/update-password/update-password.action";
import type { SetPasswordState, UpdatePasswordState } from "../../types/password-settings.types";

interface PasswordSettingsFormProps {
  hasPassword: boolean;
}

const setInitialState: SetPasswordState = {
  status: FORM_STATUS.IDLE,
  values: {
    confirmPassword: "",
    newPassword: "",
  },
};

const updateInitialState: UpdatePasswordState = {
  status: FORM_STATUS.IDLE,
  values: {
    confirmPassword: "",
    currentPassword: "",
    newPassword: "",
    revokeOtherSessions: "",
  },
};

const PasswordSettingsForm = ({ hasPassword }: PasswordSettingsFormProps) => {
  const t = useTranslations("settings.security.password");
  const common = useTranslations("common.actions");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [setState, setAction, isSettingPassword] = useActionState(setPasswordAction, setInitialState);
  const [updateState, updateAction, isUpdatingPassword] = useActionState(updatePasswordAction, updateInitialState);
  const state = hasPassword ? updateState : setState;
  const isPending = hasPassword ? isUpdatingPassword : isSettingPassword;
  const isCompleted = state.status === FORM_STATUS.SUCCESS;
  const showErrorLabel = Object.keys(state.fieldErrors ?? {}).length > 1;

  useEffect(() => {
    if (isCompleted) {
      toast.success(t("success"));
    }
  }, [isCompleted, t]);

  return (
    <form action={hasPassword ? updateAction : setAction} className="flex max-w-2xl flex-col gap-6">
      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(12rem,1fr)]">
        <div className="flex flex-col gap-2">
          {hasPassword && (
            <InputPassword
              name="currentPassword"
              autoComplete="current-password"
              placeholder={t("current_password")}
              defaultValue={hasPassword ? updateState.values.currentPassword : ""}
              isInvalid={Boolean(hasPassword && updateState.fieldErrors?.currentPassword)}
              showErrorLabel={showErrorLabel}
              disabled={isPending || isCompleted}
              required
            />
          )}
          <InputPassword
            name="newPassword"
            autoComplete="new-password"
            placeholder={t("new_password")}
            defaultValue={state.values.newPassword}
            isInvalid={Boolean(state.fieldErrors?.newPassword)}
            showErrorLabel={showErrorLabel}
            disabled={isPending || isCompleted}
            required
          />
          <InputPassword
            name="confirmPassword"
            autoComplete="new-password"
            placeholder={t("confirm_password")}
            defaultValue={state.values.confirmPassword}
            isInvalid={Boolean(state.fieldErrors?.confirmPassword)}
            showErrorLabel={showErrorLabel}
            disabled={isPending || isCompleted}
            required
          />

          {hasPassword && (
            <label className="mt-4 flex items-center gap-2 text-xs/relaxed text-muted-foreground">
              <Switch
                checked={revokeOtherSessions}
                disabled={isPending || isCompleted}
                onCheckedChange={setRevokeOtherSessions}
              />
              <span>{t("revoke_other_sessions")}</span>
              <input type="hidden" name="revokeOtherSessions" value={revokeOtherSessions ? "on" : ""} />
            </label>
          )}

          <FormErrors fieldErrors={state.fieldErrors} formError={state.formError} />
        </div>

        <aside className="space-y-3 rounded-lg border border-border/70 bg-muted/20 p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide">{t("requirements")}</h3>
          <ul className="space-y-2 text-xs/relaxed text-muted-foreground">
            <li>{t("min_length")}</li>
            <li>{t("must_match")}</li>
            {hasPassword && <li>{t("must_be_different")}</li>}
          </ul>
        </aside>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending || isCompleted}>
          {isPending ? common("loading") : common("confirm")}
        </Button>
      </div>
    </form>
  );
};

export { PasswordSettingsForm };
