"use client";

import { useTranslations } from "next-intl";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { InputPassword } from "@/components/ui/input-password";
import { Switch } from "@/components/ui/switch";
import { ConfirmIdentityFlow } from "@/features/settings/security/confirm-identity/components/confirm-identity-flow";
import { cn } from "@/lib/utils/cn";
import { PasswordStepIndicator } from "../password-step-indicator";
import {
  PASSWORD_SETTINGS_STEP,
  usePasswordSettingsForm,
} from "./hooks/use-password-settings-form";

interface PasswordSettingsFormProps {
  hasPassword: boolean;
  isFresh: boolean;
  userEmail: string;
}

const PasswordSettingsForm = ({
  hasPassword,
  isFresh,
  userEmail,
}: PasswordSettingsFormProps) => {
  const t = useTranslations("settings.security.password");
  const common = useTranslations("common.actions");
  const {
    actions,
    canSubmitPassword,
    currentPasswordFieldError,
    handleIdentityConfirmed,
    handleIdentityStepChange,
    handlePasswordChange,
    isPasswordCompleted,
    isPasswordPending,
    passwordFieldErrors,
    passwordFormError,
    passwordForm,
    recommended,
    requiredRules,
    revokeOtherSessions,
    setRevokeOtherSessions,
    showErrorLabel,
    step,
    steps,
  } = usePasswordSettingsForm({ hasPassword, isFresh });

  return (
    <div className="flex max-w-3xl flex-col gap-8 w-full">
      <PasswordStepIndicator currentStep={step} steps={steps} />

      {(step === PASSWORD_SETTINGS_STEP.REAUTHENTICATE ||
        step === PASSWORD_SETTINGS_STEP.TWO_FACTOR) && (
        <ConfirmIdentityFlow
          className="max-w-3xl w-full "
          userEmail={userEmail}
          onConfirmed={handleIdentityConfirmed}
          onStepChange={handleIdentityStepChange}
        />
      )}

      {step === PASSWORD_SETTINGS_STEP.PASSWORD && (
        <form
          action={hasPassword ? actions.updateAction : actions.setAction}
          className="flex flex-col gap-8"
        >
          <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(12rem,1fr)]">
            <div className="flex flex-col gap-2">
              {hasPassword && (
                <InputPassword
                  name="currentPassword"
                  autoComplete="current-password"
                  placeholder={t("current_password")}
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  isInvalid={Boolean(currentPasswordFieldError)}
                  showErrorLabel={showErrorLabel}
                  disabled={isPasswordPending || isPasswordCompleted}
                  required
                />
              )}
              <InputPassword
                name="newPassword"
                autoComplete="new-password"
                placeholder={t("new_password")}
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                isInvalid={Boolean(passwordFieldErrors?.newPassword)}
                showErrorLabel={showErrorLabel}
                disabled={isPasswordPending || isPasswordCompleted}
                required
              />
              <InputPassword
                name="confirmPassword"
                autoComplete="new-password"
                placeholder={t("confirm_password")}
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                isInvalid={Boolean(passwordFieldErrors?.confirmPassword)}
                showErrorLabel={showErrorLabel}
                disabled={isPasswordPending || isPasswordCompleted}
                required
              />

              {hasPassword && (
                <label className="mt-6 flex items-center gap-2 text-xs/relaxed font-medium">
                  <Switch
                    checked={revokeOtherSessions}
                    disabled={isPasswordPending || isPasswordCompleted}
                    onCheckedChange={setRevokeOtherSessions}
                  />
                  <span>{t("revoke_other_sessions")}</span>
                  <input
                    type="hidden"
                    name="revokeOtherSessions"
                    value={revokeOtherSessions ? "on" : ""}
                  />
                </label>
              )}

              <FormErrors
                fieldErrors={passwordFieldErrors}
                formError={passwordFormError}
              />
            </div>

            <aside className="space-y-5">
              <section>
                <h3 className="text-sm font-semibold">{t("required_group")}</h3>
                <ul className="mt-1 list-inside list-[disclosure-closed] marker:text-xs">
                  {requiredRules.map((rule) => (
                    <li
                      className={cn(
                        "text-xs/relaxed text-muted-foreground transition-colors",
                        rule.met && "text-primary",
                      )}
                      key={rule.key}
                      title={t(rule.tooltip)}
                    >
                      {t(rule.key)}
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="text-sm font-semibold">
                  {t("recommended_group")}
                </h3>
                <ul className="mt-1 list-inside list-[disclosure-closed] marker:text-xs">
                  {recommended.map((rule) => (
                    <li
                      className={cn(
                        "text-xs/relaxed text-muted-foreground transition-colors",
                        rule.met && "text-primary",
                      )}
                      key={rule.key}
                    >
                      {t(rule.key)}
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={!canSubmitPassword}>
              {isPasswordPending ? common("loading") : common("confirm")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export { PasswordSettingsForm };
