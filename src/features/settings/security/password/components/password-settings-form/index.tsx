"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useTranslations } from "next-intl";
import { CoreCheck } from "@zcorvus/core-react";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTPMethod } from "@/components/ui/input-otp-method";
import { InputPassword } from "@/components/ui/input-password";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";
import { PasswordStepIndicator } from "../password-step-indicator";
import { PASSWORD_SETTINGS_STEP, usePasswordSettingsForm } from "./hooks/use-password-settings-form";

interface PasswordSettingsFormProps {
  hasPassword: boolean;
  isFresh: boolean;
  userEmail: string;
}

const PasswordSettingsForm = ({ hasPassword, isFresh, userEmail }: PasswordSettingsFormProps) => {
  const t = useTranslations("settings.security.password");
  const common = useTranslations("common.actions");
  const authActions = useTranslations("auth.actions");
  const {
    actions,
    backupCode,
    canSubmitPassword,
    currentPasswordFieldError,
    handleCodeChange,
    handlePasswordChange,
    handleToggleMethod,
    isBackupMethod,
    isPasswordCompleted,
    isPasswordPending,
    isReauthenticating,
    isVerifyingTwoFactor,
    method,
    passwordFieldErrors,
    passwordFormError,
    passwordForm,
    recommended,
    reauthenticateState,
    requiredRules,
    revokeOtherSessions,
    setRevokeOtherSessions,
    showErrorLabel,
    step,
    steps,
    totpCode,
    twoFactorFormRef,
    twoFactorState,
  } = usePasswordSettingsForm({ hasPassword, isFresh, userEmail });

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <PasswordStepIndicator currentStep={step} steps={steps} />

      {step === PASSWORD_SETTINGS_STEP.REAUTHENTICATE && (
        <div className="flex max-w-xl flex-col gap-8">
          <header>
            <h2 className="text-xl font-semibold">{t("reauthenticate_title")}</h2>
            <p className="mt-1 max-w-lg text-xs/relaxed text-muted-foreground">{t("reauthenticate_description")}</p>
          </header>

          <form action={actions.reauthenticateAction} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Input
              containerClassName="sm:col-span-2"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t("email")}
              defaultValue={reauthenticateState.values.email}
              isInvalid={Boolean(reauthenticateState.fieldErrors?.email)}
              disabled={isReauthenticating}
              required
            />
            <InputPassword
              name="password"
              autoComplete="current-password"
              placeholder={t("current_password")}
              defaultValue={reauthenticateState.values.password}
              isInvalid={Boolean(reauthenticateState.fieldErrors?.password)}
              disabled={isReauthenticating}
              required
            />
            <Button type="submit" disabled={isReauthenticating}>
              {isReauthenticating ? common("loading") : common("confirm")}
            </Button>
            <div className="sm:col-span-2">
              <FormErrors
                fieldErrors={reauthenticateState.fieldErrors}
                formError={reauthenticateState.formError}
              />
            </div>
          </form>
        </div>
      )}

      {step === PASSWORD_SETTINGS_STEP.TWO_FACTOR && (
        <div className="flex max-w-xl flex-col gap-8">
          <header>
            <h2 className="text-xl font-semibold">{t("two_factor_title")}</h2>
            <p className="mt-1 max-w-lg text-xs/relaxed text-muted-foreground">{t("two_factor_description")}</p>
          </header>

          <form ref={twoFactorFormRef} action={actions.twoFactorAction} className="flex flex-col gap-5">
            <InputOTPMethod
              value={isBackupMethod ? backupCode : totpCode}
              method={method}
              showSeparator={false}
              pattern={isBackupMethod ? undefined : REGEXP_ONLY_DIGITS}
              onChange={handleCodeChange}
              onComplete={() => twoFactorFormRef.current?.requestSubmit()}
              inputSlotClassName={cn(isBackupMethod && "w-[clamp(1.75rem,7vw,2rem)]")}
              disabled={isVerifyingTwoFactor}
            />
            <Button
              type="button"
              variant="link"
              className="self-end text-xs text-muted-foreground hover:text-foreground"
              onClick={handleToggleMethod}
            >
              {isBackupMethod ? authActions("use_totp_code") : authActions("use_backup_code")}
            </Button>
            <FormErrors fieldErrors={twoFactorState.fieldErrors} formError={twoFactorState.formError} />
            <input type="hidden" name="totpCode" value={totpCode} />
            <input type="hidden" name="backupCode" value={backupCode} />
          </form>
        </div>
      )}

      {step === PASSWORD_SETTINGS_STEP.PASSWORD && (
        <form action={hasPassword ? actions.updateAction : actions.setAction} className="flex flex-col gap-8">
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
                  <input type="hidden" name="revokeOtherSessions" value={revokeOtherSessions ? "on" : ""} />
                </label>
              )}

              <FormErrors fieldErrors={passwordFieldErrors} formError={passwordFormError} />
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
                <h3 className="text-sm font-semibold">{t("recommended_group")}</h3>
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
