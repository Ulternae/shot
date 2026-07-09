"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  CONFIRM_IDENTITY_STEP,
  type ConfirmIdentityStep,
} from "@/features/settings/security/confirm-identity/types/confirm-identity.types";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { setPasswordAction } from "../../../actions/set-password/set-password.action";
import { updatePasswordAction } from "../../../actions/update-password/update-password.action";
import type {
  SetPasswordState,
  UpdatePasswordState,
} from "../../../types/password-settings.types";
import type { PasswordStep } from "../../password-step-indicator";

interface UsePasswordSettingsFormProps {
  hasPassword: boolean;
  isFresh: boolean;
}

const PASSWORD_SETTINGS_STEP = {
  PASSWORD: "password",
  REAUTHENTICATE: "reauthenticate",
  TWO_FACTOR: "two_factor",
} as const;

type PasswordSettingsStep =
  (typeof PASSWORD_SETTINGS_STEP)[keyof typeof PASSWORD_SETTINGS_STEP];

const recommendedRules = [
  { regex: /[a-z]/, key: "lowercase_letter" },
  { regex: /[A-Z]/, key: "uppercase_letter" },
  { regex: /[0-9]/, key: "number" },
  {
    regex: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
    key: "special_character",
  },
] as const;

const setInitialState: SetPasswordState = {
  status: FORM_STATUS.IDLE,
  values: {
    confirmPassword: "",
    newPassword: "",
  },
};

const updateInitialState: UpdatePasswordState = {
  status: FORM_STATUS.IDLE,
  values: {
    confirmPassword: "",
    currentPassword: "",
    newPassword: "",
    revokeOtherSessions: "",
  },
};

const usePasswordSettingsForm = ({
  hasPassword,
  isFresh,
}: UsePasswordSettingsFormProps) => {
  const t = useTranslations("settings.security.password");
  const router = useRouter();
  const [passwordForm, setPasswordForm] = useState({
    confirmPassword: "",
    currentPassword: "",
    newPassword: "",
  });
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [isIdentityConfirmed, setIsIdentityConfirmed] = useState(isFresh);
  const [identityStep, setIdentityStep] = useState<ConfirmIdentityStep>(
    CONFIRM_IDENTITY_STEP.PASSWORD,
  );
  const [hasUsedTwoFactor, setHasUsedTwoFactor] = useState(false);
  const [setState, setAction, isSettingPassword] = useActionState(
    setPasswordAction,
    setInitialState,
  );
  const [updateState, updateAction, isUpdatingPassword] = useActionState(
    updatePasswordAction,
    updateInitialState,
  );

  const passwordState = hasPassword ? updateState : setState;
  const isPasswordPending = hasPassword ? isUpdatingPassword : isSettingPassword;
  const isPasswordCompleted = passwordState.status === FORM_STATUS.SUCCESS;
  const showErrorLabel = Object.keys(passwordState.fieldErrors ?? {}).length > 1;
  const currentPasswordFieldError = hasPassword
    ? updateState.fieldErrors?.currentPassword
    : undefined;

  const step = useMemo<PasswordSettingsStep>(() => {
    if (isIdentityConfirmed) {
      return PASSWORD_SETTINGS_STEP.PASSWORD;
    }

    return identityStep === CONFIRM_IDENTITY_STEP.TWO_FACTOR
      ? PASSWORD_SETTINGS_STEP.TWO_FACTOR
      : PASSWORD_SETTINGS_STEP.REAUTHENTICATE;
  }, [identityStep, isIdentityConfirmed]);

  const steps: PasswordStep[] = useMemo(() => {
    const nextSteps: PasswordStep[] = [];

    if (!isFresh) {
      nextSteps.push({
        key: PASSWORD_SETTINGS_STEP.REAUTHENTICATE,
        label: t("reauthenticate_step"),
      });
    }

    if (step === PASSWORD_SETTINGS_STEP.TWO_FACTOR || hasUsedTwoFactor) {
      nextSteps.push({
        key: PASSWORD_SETTINGS_STEP.TWO_FACTOR,
        label: t("two_factor_step"),
      });
    }

    nextSteps.push({
      key: PASSWORD_SETTINGS_STEP.PASSWORD,
      label: t("password_step"),
    });

    return nextSteps;
  }, [hasUsedTwoFactor, isFresh, step, t]);

  const passwordMatch =
    passwordForm.newPassword.length >= 8 &&
    passwordForm.confirmPassword.length >= 8 &&
    passwordForm.newPassword === passwordForm.confirmPassword;
  const differentPassword =
    !hasPassword ||
    (passwordForm.newPassword.length >= 8 &&
      passwordForm.newPassword !== passwordForm.currentPassword);
  const canSubmitPassword =
    passwordMatch &&
    differentPassword &&
    !isPasswordPending &&
    !isPasswordCompleted;

  const requiredRules = [
    {
      key: "min_length",
      met: passwordForm.newPassword.length >= 8,
      tooltip:
        passwordForm.newPassword.length >= 8
          ? "password_length_ready"
          : "password_length_pending",
    },
    {
      key: "must_match",
      met: passwordMatch,
      tooltip: passwordMatch ? "passwords_match" : "passwords_pending",
    },
    ...(hasPassword
      ? [
          {
            key: "must_be_different",
            met: differentPassword,
            tooltip: differentPassword
              ? "password_is_different"
              : "password_is_same",
          },
        ]
      : []),
  ];

  const recommended = recommendedRules.map((rule) => ({
    ...rule,
    met: rule.regex.test(passwordForm.newPassword),
  }));

  useEffect(() => {
    if (!isPasswordCompleted) {
      return;
    }

    toast.success(t("success"));
    router.replace("/settings/security");
    router.refresh();
  }, [isPasswordCompleted, router, t]);

  const handleIdentityConfirmed = () => {
    setIsIdentityConfirmed(true);
  };

  const handleIdentityStepChange = (nextStep: ConfirmIdentityStep) => {
    setIdentityStep(nextStep);

    if (nextStep === CONFIRM_IDENTITY_STEP.TWO_FACTOR) {
      setHasUsedTwoFactor(true);
    }
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  return {
    actions: {
      setAction,
      updateAction,
    },
    canSubmitPassword,
    currentPasswordFieldError,
    handleIdentityConfirmed,
    handleIdentityStepChange,
    handlePasswordChange,
    isPasswordCompleted,
    isPasswordPending,
    passwordFieldErrors: passwordState.fieldErrors,
    passwordForm,
    passwordFormError: passwordState.formError,
    recommended,
    requiredRules,
    revokeOtherSessions,
    setRevokeOtherSessions,
    showErrorLabel,
    step,
    steps,
  };
};

export { PASSWORD_SETTINGS_STEP, usePasswordSettingsForm };
export type { PasswordSettingsStep };
