"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { enableTwoFactorAction } from "../../../actions/enable-two-factor/enable-two-factor.action";
import { verifyEnableTwoFactorAction } from "../../../actions/verify-enable-two-factor/verify-enable-two-factor.action";
import type {
  EnableTwoFactorState,
  VerifyEnableTwoFactorState,
} from "../../../types/two-factor-settings.types";

const TWO_FACTOR_ENABLE_STEP = {
  BACKUP_CODES: "backup_codes",
  CONFIRM_PASSWORD: "confirm_password",
  DOWNLOAD_APP: "download_app",
  SCAN_QR: "scan_qr",
  VERIFY_CODE: "verify_code",
} as const;

type TwoFactorEnableStep =
  (typeof TWO_FACTOR_ENABLE_STEP)[keyof typeof TWO_FACTOR_ENABLE_STEP];

const orderedSteps = [
  TWO_FACTOR_ENABLE_STEP.DOWNLOAD_APP,
  TWO_FACTOR_ENABLE_STEP.CONFIRM_PASSWORD,
  TWO_FACTOR_ENABLE_STEP.SCAN_QR,
  TWO_FACTOR_ENABLE_STEP.VERIFY_CODE,
  TWO_FACTOR_ENABLE_STEP.BACKUP_CODES,
] as const;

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

const getBackupCodesText = (backupCodes: string[]) => [
  "Shot recovery codes",
  "",
  ...backupCodes,
  "",
].join("\n");

const getTotpSecret = (totpURI?: string) => {
  if (!totpURI) {
    return "";
  }

  try {
    return new URL(totpURI).searchParams.get("secret") ?? "";
  } catch {
    return "";
  }
};

const useTwoFactorEnableFlow = () => {
  const t = useTranslations("settings.security.two_factor");
  const router = useRouter();
  const verifyFormRef = useRef<HTMLFormElement>(null);
  const didShowEnabledToast = useRef(false);

  const [requestedStep, setRequestedStep] = useState<TwoFactorEnableStep>(
    TWO_FACTOR_ENABLE_STEP.DOWNLOAD_APP,
  );

  const [totpCode, setTotpCode] = useState("");

  const [enableState, enableAction, isEnabling] = useActionState(
    enableTwoFactorAction,
    enableInitialState,
  );

  const [verifyState, verifyAction, isVerifying] = useActionState(
    verifyEnableTwoFactorAction,
    verifyInitialState,
  );

  const setup =
    enableState.status === FORM_STATUS.SUCCESS ? enableState.data : undefined;

  const backupCodes = setup?.backupCodes ?? [];
  const manualKey = getTotpSecret(setup?.totpURI);
  const isSetupReady = Boolean(setup?.totpURI);
  const isVerified = verifyState.status === FORM_STATUS.SUCCESS;

  const step = useMemo<TwoFactorEnableStep>(() => {
    if (isVerified) {
      return TWO_FACTOR_ENABLE_STEP.BACKUP_CODES;
    }

    if (
      isSetupReady &&
      requestedStep === TWO_FACTOR_ENABLE_STEP.CONFIRM_PASSWORD
    ) {
      return TWO_FACTOR_ENABLE_STEP.SCAN_QR;
    }

    return requestedStep;
  }, [isSetupReady, isVerified, requestedStep]);

  const activeStepIndex = orderedSteps.indexOf(step);

  const steps = useMemo(() => {
    const labels = {
      [TWO_FACTOR_ENABLE_STEP.BACKUP_CODES]: t("backup_codes_step"),
      [TWO_FACTOR_ENABLE_STEP.CONFIRM_PASSWORD]: t("confirm_password_step"),
      [TWO_FACTOR_ENABLE_STEP.DOWNLOAD_APP]: t("download_app_step"),
      [TWO_FACTOR_ENABLE_STEP.SCAN_QR]: t("scan_qr_step"),
      [TWO_FACTOR_ENABLE_STEP.VERIFY_CODE]: t("verify_code_step"),
    };

    return orderedSteps.map((key, index) => ({
      active: key === step,
      completed: index < activeStepIndex,
      key,
      label: labels[key],
    }));
  }, [activeStepIndex, step, t]);

  useEffect(() => {
    if (!isVerified || didShowEnabledToast.current) {
      return;
    }

    didShowEnabledToast.current = true;
    toast.success(t("enabled_success"));
  }, [isVerified, t]);

  const goBack = () => {
    if (step === TWO_FACTOR_ENABLE_STEP.CONFIRM_PASSWORD) {
      setRequestedStep(TWO_FACTOR_ENABLE_STEP.DOWNLOAD_APP);
      return;
    }

    if (step === TWO_FACTOR_ENABLE_STEP.VERIFY_CODE) {
      setRequestedStep(TWO_FACTOR_ENABLE_STEP.SCAN_QR);
    }
  };

  const goNext = () => {
    if (step === TWO_FACTOR_ENABLE_STEP.DOWNLOAD_APP) {
      setRequestedStep(TWO_FACTOR_ENABLE_STEP.CONFIRM_PASSWORD);
      return;
    }

    if (step === TWO_FACTOR_ENABLE_STEP.SCAN_QR) {
      setRequestedStep(TWO_FACTOR_ENABLE_STEP.VERIFY_CODE);
    }
  };

  const finish = () => {
    router.replace("/settings/security");
    router.refresh();
  };

  const copyBackupCodes = async () => {
    if (backupCodes.length === 0) {
      return;
    }

    await navigator.clipboard.writeText(getBackupCodesText(backupCodes));
    toast.success(t("backup_codes_copied"));
  };

  const copyManualKey = async () => {
    if (!manualKey) {
      return;
    }

    await navigator.clipboard.writeText(manualKey);
    toast.success(t("secret_copied"));
  };

  const downloadBackupCodes = () => {
    if (backupCodes.length === 0) {
      return;
    }

    const blob = new Blob([getBackupCodesText(backupCodes)], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "shot-backup-codes.txt";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const handleCodeChange = (code: string) => {
    setTotpCode(code);
  };

  const submitVerification = () => {
    verifyFormRef.current?.requestSubmit();
  };

  return {
    backupCodes,
    copyBackupCodes,
    copyManualKey,
    downloadBackupCodes,
    enableAction,
    enableState,
    finish,
    goBack,
    goNext,
    handleCodeChange,
    isEnabling,
    isVerifying,
    manualKey,
    setup,
    step,
    steps,
    submitVerification,
    totpCode,
    verifyAction,
    verifyFormRef,
    verifyState,
  };
};

export { TWO_FACTOR_ENABLE_STEP, useTwoFactorEnableFlow };
export type { TwoFactorEnableStep };