"use client";

import { useTranslations } from "next-intl";
import { CoreAngleLeft, CoreAngleRight } from "@zcorvus/core-react";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { InputPassword } from "@/components/ui/input-password";
import type { EnableTwoFactorState } from "../../../types/two-factor-settings.types";
import { StepHeader } from "./step-header";

interface ConfirmPasswordStepProps {
  action: (formData: FormData) => void;
  isPending: boolean;
  onBack: () => void;
  state: EnableTwoFactorState;
  stepNumber: number;
}

const ConfirmPasswordStep = ({
  action,
  isPending,
  onBack,
  state,
  stepNumber,
}: ConfirmPasswordStepProps) => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");

  return (
    <form action={action} className="contents">
      <div className="flex max-w-xl flex-col gap-10">
        <StepHeader
          number={stepNumber}
          title={t("enable_2fa")}
          description={t("confirm_password_description")}
        />

        <div className="flex flex-col gap-4">
          <InputPassword
            name="password"
            autoComplete="current-password"
            placeholder={t("password")}
            defaultValue={state.values.password}
            isInvalid={Boolean(state.fieldErrors?.password)}
            disabled={isPending}
            required
          />

          <FormErrors
            fieldErrors={state.fieldErrors}
            formError={state.formError}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onBack}
          aria-label={common("back")}
        >
          <CoreAngleLeft />
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending ? common("loading") : common("confirm")}
          <CoreAngleRight data-icon="inline-end" />
        </Button>
      </div>
    </form>
  );
};

export { ConfirmPasswordStep };
