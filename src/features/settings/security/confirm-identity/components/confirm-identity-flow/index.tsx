"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useTranslations } from "next-intl";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTPMethod } from "@/components/ui/input-otp-method";
import { InputPassword } from "@/components/ui/input-password";
import { cn } from "@/lib/utils/cn";
import {
  CONFIRM_IDENTITY_STEP,
  type ConfirmIdentityStep,
} from "../../types/confirm-identity.types";
import { useConfirmIdentityFlow } from "./hooks/use-confirm-identity-flow";

interface ConfirmIdentityFlowProps {
  className?: string;
  onConfirmed: () => void;
  onStepChange?: (step: ConfirmIdentityStep) => void;
  userEmail: string;
}

const ConfirmIdentityFlow = ({
  className,
  onConfirmed,
  onStepChange,
  userEmail,
}: ConfirmIdentityFlowProps) => {
  const t = useTranslations("settings.security.confirm_identity");
  const common = useTranslations("common.actions");
  const authActions = useTranslations("auth.actions");
  const {
    actions,
    backupCode,
    confirmIdentityState,
    handleCodeChange,
    handleToggleMethod,
    isBackupMethod,
    isConfirming,
    isVerifyingTwoFactor,
    method,
    step,
    totpCode,
    twoFactorFormRef,
    twoFactorState,
  } = useConfirmIdentityFlow({ onConfirmed, onStepChange, userEmail });

  if (step === CONFIRM_IDENTITY_STEP.TWO_FACTOR) {
    return (
      <div className={cn("flex w-full max-w-xl flex-col gap-8", className)}>
        <header>
          <h2 className="text-xl font-semibold">{t("two_factor_title")}</h2>
          <p className="mt-1 max-w-lg text-xs/relaxed text-muted-foreground">
            {t("two_factor_description")}
          </p>
        </header>

        <form
          ref={twoFactorFormRef}
          action={actions.twoFactorFormAction}
          className="flex flex-col gap-5"
        >
          <InputOTPMethod
            value={isBackupMethod ? backupCode : totpCode}
            method={method}
            showSeparator={false}
            pattern={isBackupMethod ? undefined : REGEXP_ONLY_DIGITS}
            onChange={handleCodeChange}
            onComplete={() => twoFactorFormRef.current?.requestSubmit()}
            inputSlotClassName={cn(
              isBackupMethod && "w-[clamp(1.75rem,7vw,2rem)]",
            )}
            disabled={isVerifyingTwoFactor}
          />
          <Button
            type="button"
            variant="link"
            className="self-end text-xs text-muted-foreground hover:text-foreground"
            onClick={handleToggleMethod}
          >
            {isBackupMethod
              ? authActions("use_totp_code")
              : authActions("use_backup_code")}
          </Button>
          <FormErrors
            fieldErrors={twoFactorState.fieldErrors}
            formError={twoFactorState.formError}
          />
          <input type="hidden" name="totpCode" value={totpCode} />
          <input type="hidden" name="backupCode" value={backupCode} />
        </form>
      </div>
    );
  }

  return (
    <div className={cn("flex w-full max-w-xl flex-col gap-8", className)}>
      <header>
        <h2 className="text-xl font-semibold">{t("title")}</h2>
        <p className="mt-1 max-w-lg text-xs/relaxed text-muted-foreground">
          {t("description")}
        </p>
      </header>

      <form
        action={actions.confirmIdentityFormAction}
        className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"
      >
        <Input
          containerClassName="sm:col-span-2"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("email")}
          defaultValue={confirmIdentityState.values.email}
          isInvalid={Boolean(confirmIdentityState.fieldErrors?.email)}
          disabled={isConfirming}
          required
        />
        <InputPassword
          name="password"
          autoComplete="current-password"
          placeholder={t("password")}
          defaultValue={confirmIdentityState.values.password}
          isInvalid={Boolean(confirmIdentityState.fieldErrors?.password)}
          disabled={isConfirming}
          required
        />
        <Button type="submit" disabled={isConfirming}>
          {isConfirming ? common("loading") : common("confirm")}
        </Button>
        <div className="sm:col-span-2">
          <FormErrors
            fieldErrors={confirmIdentityState.fieldErrors}
            formError={confirmIdentityState.formError}
          />
        </div>
      </form>
    </div>
  );
};

export { ConfirmIdentityFlow };
