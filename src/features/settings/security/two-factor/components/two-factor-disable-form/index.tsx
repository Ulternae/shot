"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { InputPassword } from "@/components/ui/input-password";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { disableTwoFactorAction } from "../../actions/disable-two-factor/disable-two-factor.action";
import type { DisableTwoFactorState } from "../../types/two-factor-settings.types";

const initialState: DisableTwoFactorState = {
  status: FORM_STATUS.IDLE,
  values: {
    password: "",
  },
};

const TwoFactorDisableForm = () => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");
  const router = useRouter();
  const [state, action, isPending] = useActionState(disableTwoFactorAction, initialState);
  const isCompleted = state.status === FORM_STATUS.SUCCESS;

  useEffect(() => {
    if (!isCompleted) {
      return;
    }

    toast.success(t("disabled_success"));
    router.replace("/settings/security/2fa");
    router.refresh();
  }, [isCompleted, router, t]);

  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <p className="text-xs/relaxed text-muted-foreground">{t("disable_description")}</p>
      <InputPassword
        name="password"
        autoComplete="current-password"
        placeholder={t("confirm_password")}
        defaultValue={state.values.password}
        isInvalid={Boolean(state.fieldErrors?.password)}
        disabled={isPending || isCompleted}
        required
      />
      <FormErrors fieldErrors={state.fieldErrors} formError={state.formError} />
      <div className="flex justify-end">
        <Button type="submit" variant="destructive" disabled={isPending || isCompleted}>
          {isPending ? common("loading") : t("disable")}
        </Button>
      </div>
    </form>
  );
};

export { TwoFactorDisableForm };
