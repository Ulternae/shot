"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { METHOD_AUTH, type MethodAuth } from "@/components/ui/input-otp-method";
import { verifyTwoFactorAction } from "@/features/auth/actions/verify-two-factor/verify-two-factor.action";
import type { TwoFactorState } from "@/features/auth/types/form.types";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { reauthenticatePasswordAction } from "../../../actions/reauthenticate-password/reauthenticate-password.action";
import { setPasswordAction } from "../../../actions/set-password/set-password.action";
import { updatePasswordAction } from "../../../actions/update-password/update-password.action";
import type {
  ReauthenticatePasswordState,
  SetPasswordState,
  UpdatePasswordState,
} from "../../../types/password-settings.types";
import type { PasswordStep } from "../../password-step-indicator";

interface UsePasswordSettingsFormProps {
  hasPassword: boolean;
  isFresh: boolean;
  userEmail: string;
}

const PASSWORD_SETTINGS_STEP = {
  PASSWORD: "password",
  REAUTHENTICATE: "reauthenticate",
  TWO_FACTOR: "two_factor",
} as const;

type PasswordSettingsStep = typeof PASSWORD_SETTINGS_STEP[keyof typeof PASSWORD_SETTINGS_STEP];

const recommendedRules = [
  { regex: /[a-z]/, key: "lowercase_letter" },
  { regex: /[A-Z]/, key: "uppercase_letter" },
  { regex: /[0-9]/, key: "number" },
  { regex: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/, key: "special_character" },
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

const twoFactorInitialState: TwoFactorState = {
  status: FORM_STATUS.IDLE,
  values: {
    backupCode: "",
    totpCode: "",
  },
};

const usePasswordSettingsForm = ({ hasPassword, isFresh, userEmail }: UsePasswordSettingsFormProps) => {
  const t = useTranslations("settings.security.password");
  const router = useRouter();
  const [passwordForm, setPasswordForm] = useState({
    confirmPassword: "",
    currentPassword: "",
    newPassword: "",
  });
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [method, setMethod] = useState<MethodAuth>(METHOD_AUTH.TOTP);
  const [totpCode, setTotpCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const twoFactorFormRef = useRef<HTMLFormElement>(null);

  const reauthenticateInitialState: ReauthenticatePasswordState = useMemo(() => ({
    status: FORM_STATUS.IDLE,
    values: {
      email: userEmail,
      password: "",
    },
  }), [userEmail]);

  const [reauthenticateState, reauthenticateAction, isReauthenticating] = useActionState(
    reauthenticatePasswordAction,
    reauthenticateInitialState,
  );
  const [twoFactorState, twoFactorAction, isVerifyingTwoFactor] = useActionState<TwoFactorState, FormData>(
    verifyTwoFactorAction,
    twoFactorInitialState,
  );
  const [setState, setAction, isSettingPassword] = useActionState(setPasswordAction, setInitialState);
  const [updateState, updateAction, isUpdatingPassword] = useActionState(updatePasswordAction, updateInitialState);

  const passwordState = hasPassword ? updateState : setState;
  const isPasswordPending = hasPassword ? isUpdatingPassword : isSettingPassword;
  const isPasswordCompleted = passwordState.status === FORM_STATUS.SUCCESS;
  const showErrorLabel = Object.keys(passwordState.fieldErrors ?? {}).length > 1;
  const isBackupMethod = method === METHOD_AUTH.BACKUP;
  const currentPasswordFieldError = hasPassword ? updateState.fieldErrors?.currentPassword : undefined;

  const step = useMemo<PasswordSettingsStep>(() => {
  if (twoFactorState.status === FORM_STATUS.SUCCESS) {
    return PASSWORD_SETTINGS_STEP.PASSWORD;
  }

  if (reauthenticateState.status === FORM_STATUS.SUCCESS) {
    return reauthenticateState.data?.twoFactorRedirect
      ? PASSWORD_SETTINGS_STEP.TWO_FACTOR
      : PASSWORD_SETTINGS_STEP.PASSWORD;
  }

  return isFresh
    ? PASSWORD_SETTINGS_STEP.PASSWORD
    : PASSWORD_SETTINGS_STEP.REAUTHENTICATE;
}, [
  isFresh,
  reauthenticateState.data?.twoFactorRedirect,
  reauthenticateState.status,
  twoFactorState.status,
]);

  const steps: PasswordStep[] = useMemo(() => {
    const nextSteps: PasswordStep[] = [];

    if (!isFresh) {
      nextSteps.push({
        key: PASSWORD_SETTINGS_STEP.REAUTHENTICATE,
        label: t("reauthenticate_step"),
      });
    }

    if (step === PASSWORD_SETTINGS_STEP.TWO_FACTOR || twoFactorState.status === FORM_STATUS.SUCCESS) {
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
  }, [isFresh, step, t, twoFactorState.status]);

  const passwordMatch = passwordForm.newPassword.length >= 8
    && passwordForm.confirmPassword.length >= 8
    && passwordForm.newPassword === passwordForm.confirmPassword;
  const differentPassword = !hasPassword
    || (passwordForm.newPassword.length >= 8 && passwordForm.newPassword !== passwordForm.currentPassword);
  const canSubmitPassword = passwordMatch && differentPassword && !isPasswordPending && !isPasswordCompleted;

  const requiredRules = [
    {
      key: "min_length",
      met: passwordForm.newPassword.length >= 8,
      tooltip: passwordForm.newPassword.length >= 8 ? "password_length_ready" : "password_length_pending",
    },
    {
      key: "must_match",
      met: passwordMatch,
      tooltip: passwordMatch ? "passwords_match" : "passwords_pending",
    },
    ...(hasPassword ? [{
      key: "must_be_different",
      met: differentPassword,
      tooltip: differentPassword ? "password_is_different" : "password_is_same",
    }] : []),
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

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleToggleMethod = () => {
    setMethod((current) => current === METHOD_AUTH.TOTP ? METHOD_AUTH.BACKUP : METHOD_AUTH.TOTP);
    setTotpCode("");
    setBackupCode("");
  };

  const handleCodeChange = (code: string) => {
    if (isBackupMethod) {
      setBackupCode(code);
      return;
    }

    setTotpCode(code);
  };

  return {
    actions: {
      reauthenticateAction,
      setAction,
      twoFactorAction,
      updateAction,
    },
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
    passwordFieldErrors: passwordState.fieldErrors,
    passwordForm,
    passwordFormError: passwordState.formError,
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
  };
};

export { PASSWORD_SETTINGS_STEP, usePasswordSettingsForm };
export type { PasswordSettingsStep };
