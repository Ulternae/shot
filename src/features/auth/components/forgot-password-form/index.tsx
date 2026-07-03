"use client";

import { useActionState, useEffect, useRef } from "react";
import { CoreArrowRightToBracket } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { forgotPasswordAction } from "../../actions/forgot-password/forgot-password.action";
import type { ForgotPasswordState } from "../../types/form.types";

const INITIAL_STATE: ForgotPasswordState = {
  status: FORM_STATUS.IDLE,
  values: {
    email: "",
  },
};

const ForgotPasswordForm = () => {

  const [state, action, isPending] = useActionState<ForgotPasswordState, FormData>(forgotPasswordAction, INITIAL_STATE);
  const tAuth = useTranslations("auth");
  const tCommon = useTranslations("common");
  const hasShownSuccessToast = useRef(false);

  const isCompleted = state.status === FORM_STATUS.SUCCESS;

  useEffect(() => {
    if (!isCompleted || hasShownSuccessToast.current) {
      return;
    }

    hasShownSuccessToast.current = true;
    toast.success(tAuth("actions.email_sent"));
  }, [isCompleted, tAuth]);

  return (
    <form action={action} className="flex flex-col gap-2">
      <Input
        type="email"
        name="email"
        autoComplete="email"
        placeholder={tCommon("fields.email")}
        defaultValue={state.values.email}
        isInvalid={Boolean(state.fieldErrors?.email)}
        disabled={isCompleted}
        required
      />

      {isCompleted ? (
        <div className="relative mt-3 rounded-lg border border-border bg-background px-3 py-4 text-[13px] leading-tight text-foreground transition-colors">
          <span className="absolute top-0 left-3 max-w-[calc(100%-2rem)] -translate-y-1/2 overflow-hidden text-ellipsis whitespace-nowrap bg-background px-2 text-[11px] font-semibold leading-none text-primary uppercase">
            {tAuth("actions.email_sent")}
          </span>
          <p className="m-0 text-xs">{tAuth("screens.forgot_password.message")}</p>
        </div>
      ) : (
        <FormErrors
          fieldErrors={state.fieldErrors}
          formError={state.formError}
        />
      )}

      <div className="mt-2 flex justify-end gap-2">
        <Button
          variant="outline"
          size="icon"
          asChild
          aria-label={tAuth("actions.sign_in")}
        >
          <Link href="/login">
            <CoreArrowRightToBracket aria-hidden="true" />
          </Link>
        </Button>
        <Button type="submit" disabled={isPending || isCompleted}>
          {isPending ? tCommon("actions.loading") : tCommon("actions.confirm")}
        </Button>
      </div>
    </form>
  );

};

export { ForgotPasswordForm };
