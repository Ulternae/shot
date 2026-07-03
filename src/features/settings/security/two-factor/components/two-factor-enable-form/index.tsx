"use client";

import { useActionState, useEffect } from "react";
import { CoreArrowRight, CoreClipboard, CoreKey, CoreMobile, CoreShieldCheck } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { FormErrors } from "@/components/common/form-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputPassword } from "@/components/ui/input-password";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { enableTwoFactorAction } from "../../actions/enable-two-factor/enable-two-factor.action";
import { verifyEnableTwoFactorAction } from "../../actions/verify-enable-two-factor/verify-enable-two-factor.action";
import type {
  EnableTwoFactorState,
  VerifyEnableTwoFactorState,
} from "../../types/two-factor-settings.types";

const enableInitialState: EnableTwoFactorState = {
  status: FORM_STATUS.IDLE,
  values: {
    password: "",
  },
};

const verifyInitialState: VerifyEnableTwoFactorState = {
  status: FORM_STATUS.IDLE,
  values: {
    totpCode: "",
  },
};

const TwoFactorEnableForm = () => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");
  const router = useRouter();
  const [enableState, enableAction, isEnabling] = useActionState(enableTwoFactorAction, enableInitialState);
  const [verifyState, verifyAction, isVerifying] = useActionState(verifyEnableTwoFactorAction, verifyInitialState);
  const setup = enableState.status === FORM_STATUS.SUCCESS ? enableState.data : undefined;
  const isSetupReady = Boolean(setup?.totpURI);
  const isVerified = verifyState.status === FORM_STATUS.SUCCESS;

  useEffect(() => {
    if (!isVerified) {
      return;
    }

    toast.success(t("enabled_success"));
    router.refresh();
  }, [isVerified, router, t]);

  const steps = [
    {
      title: t("download_app"),
      description: t("download_app_description"),
      icon: CoreMobile,
      active: true,
    },
    {
      title: t("confirm_password"),
      description: t("confirm_password_description"),
      icon: CoreKey,
      active: isSetupReady,
    },
    {
      title: t("scan_qr"),
      description: t("scan_qr_description"),
      icon: CoreShieldCheck,
      active: isSetupReady,
    },
    {
      title: t("verify_code"),
      description: t("verify_code_description"),
      icon: CoreArrowRight,
      active: isVerified,
    },
    {
      title: t("save_codes"),
      description: t("save_codes_description"),
      icon: CoreClipboard,
      active: isVerified,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-end gap-1">
        {steps.map((step) => (
          <span
            className={step.active ? "size-2 rounded-full bg-primary" : "size-2 rounded-full bg-muted-foreground/50"}
            key={step.title}
          />
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <div className="rounded-lg border border-border bg-card p-4" key={step.title}>
              <div className="flex items-start gap-3">
                <span className="text-3xl font-semibold leading-none text-muted-foreground/50">{index + 1}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Icon className="size-3.5 text-primary" aria-hidden="true" />
                    <h3 className="text-sm font-medium">{step.title}</h3>
                  </div>
                  <p className="mt-2 text-xs/relaxed text-muted-foreground">{step.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!isSetupReady ? (
        <form action={enableAction} className="flex max-w-xl flex-col gap-4">
          <InputPassword
            name="password"
            autoComplete="current-password"
            placeholder={t("confirm_password")}
            defaultValue={enableState.values.password}
            isInvalid={Boolean(enableState.fieldErrors?.password)}
            disabled={isEnabling}
            required
          />
          <FormErrors fieldErrors={enableState.fieldErrors} formError={enableState.formError} />
          <div className="flex justify-end">
            <Button type="submit" disabled={isEnabling}>
              {isEnabling ? common("loading") : t("start_setup")}
            </Button>
          </div>
        </form>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(16rem,18rem)_minmax(0,1fr)]">
          <section className="flex flex-col gap-3">
            <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-white p-4">
              <QRCodeSVG value={setup?.totpURI ?? ""} className="size-full" />
            </div>
            <Input value={setup?.totpURI ?? ""} readOnly aria-label={t("manual_key")} />
          </section>

          <section className="flex flex-col gap-6">
            <form action={verifyAction} className="flex max-w-xl flex-col gap-4">
              <Input
                name="totpCode"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder={t("verify_code")}
                defaultValue={verifyState.values.totpCode}
                isInvalid={Boolean(verifyState.fieldErrors?.totpCode)}
                disabled={isVerifying || isVerified}
                required
              />
              <FormErrors fieldErrors={verifyState.fieldErrors} formError={verifyState.formError} />
              <div className="flex justify-end">
                <Button type="submit" disabled={isVerifying || isVerified}>
                  {isVerifying ? common("loading") : t("finish")}
                </Button>
              </div>
            </form>

            <div className="flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-medium">{t("recovery_codes")}</h3>
                <p className="mt-1 text-xs/relaxed text-muted-foreground">{t("save_codes_description")}</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {(setup?.backupCodes ?? []).map((code) => (
                  <code className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs" key={code}>
                    {code}
                  </code>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export { TwoFactorEnableForm };
