"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { InputPassword } from "@/components/ui/input-password";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { refreshBackupCodesAction } from "../../actions/refresh-backup-codes/refresh-backup-codes.action";
import type { RefreshBackupCodesState } from "../../types/two-factor-settings.types";

const initialState: RefreshBackupCodesState = {
  status: FORM_STATUS.IDLE,
  values: {
    password: "",
  },
};

const TwoFactorRefreshCodesForm = () => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");
  const [state, action, isPending] = useActionState(refreshBackupCodesAction, initialState);
  const backupCodes = state.status === FORM_STATUS.SUCCESS ? state.data?.backupCodes ?? [] : [];

  useEffect(() => {
    if (state.status === FORM_STATUS.SUCCESS) {
      toast.success(t("codes_refreshed_success"));
    }
  }, [state.status, t]);

  return (
    <div className="flex flex-col gap-6">
      <form action={action} className="flex max-w-xl flex-col gap-4">
        <p className="text-xs/relaxed text-muted-foreground">{t("refresh_codes_description")}</p>
        <InputPassword
          name="password"
          autoComplete="current-password"
          placeholder={t("confirm_password")}
          defaultValue={state.values.password}
          isInvalid={Boolean(state.fieldErrors?.password)}
          disabled={isPending}
          required
        />
        <FormErrors fieldErrors={state.fieldErrors} formError={state.formError} />
        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? common("loading") : t("refresh_codes")}
          </Button>
        </div>
      </form>

      {backupCodes.length > 0 && (
        <section className="flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-medium">{t("new_recovery_codes")}</h3>
            <p className="mt-1 text-xs/relaxed text-muted-foreground">{t("save_codes_description")}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {backupCodes.map((code) => (
              <code className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs" key={code}>
                {code}
              </code>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export { TwoFactorRefreshCodesForm };
