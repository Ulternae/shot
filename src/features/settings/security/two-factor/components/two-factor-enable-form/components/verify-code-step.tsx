"use client";

import type { RefObject } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useTranslations } from "next-intl";
import { CoreAngleLeft, CoreAngleRight } from "@zcorvus/core-react";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { InputOTPMethod, METHOD_AUTH } from "@/components/ui/input-otp-method";
import type { VerifyEnableTwoFactorState } from "../../../types/two-factor-settings.types";
import { StepHeader } from "./step-header";

interface VerifyCodeStepProps {
  action: (formData: FormData) => void;
  formRef: RefObject<HTMLFormElement | null>;
  isPending: boolean;
  onBack: () => void;
  onCodeChange: (code: string) => void;
  onComplete: () => void;
  state: VerifyEnableTwoFactorState;
  stepNumber: number;
  totpCode: string;
}

const VerifyCodeStep = ({
  action,
  formRef,
  isPending,
  onBack,
  onCodeChange,
  onComplete,
  state,
  stepNumber,
  totpCode,
}: VerifyCodeStepProps) => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");

  return (
    <form ref={formRef} action={action} className="contents">
      <section className="flex max-w-xl flex-col gap-10">
        <StepHeader
          number={stepNumber}
          title={t("verify_code")}
          description={t("verify_code_description")}
        />

        <div className="flex flex-col gap-5">
          <InputOTPMethod
            value={totpCode}
            method={METHOD_AUTH.TOTP}
            showSeparator={false}
            pattern={REGEXP_ONLY_DIGITS}
            onChange={onCodeChange}
            onComplete={onComplete}
            disabled={isPending}
          />

          <FormErrors
            fieldErrors={state.fieldErrors}
            formError={state.formError}
          />

          <input type="hidden" name="totpCode" value={totpCode} />
        </div>
      </section>

      <footer className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onBack}
          aria-label={common("back")}
        >
          <CoreAngleLeft aria-hidden="true" />
        </Button>

        <Button
          type="submit"
          size="icon"
          disabled={isPending || totpCode.length !== 6}
          aria-label={common("next")}
        >
          <CoreAngleRight aria-hidden="true" />
        </Button>
      </footer>
    </form>
  );
};

export { VerifyCodeStep };
