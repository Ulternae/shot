"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { METHOD_AUTH, type MethodAuth } from "@/components/ui/input-otp-method";
import { verifyTwoFactorAction } from "@/features/auth/actions/verify-two-factor/verify-two-factor.action";
import type { TwoFactorState } from "@/features/auth/types/form.types";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { confirmIdentityAction } from "../../../actions/confirm-identity/confirm-identity.action";
import {
  CONFIRM_IDENTITY_STEP,
  type ConfirmIdentityState,
  type ConfirmIdentityStep,
} from "../../../types/confirm-identity.types";

interface UseConfirmIdentityFlowProps {
  onConfirmed: () => void;
  onStepChange?: (step: ConfirmIdentityStep) => void;
  userEmail: string;
}

const twoFactorInitialState: TwoFactorState = {
  status: FORM_STATUS.IDLE,
  values: {
    backupCode: "",
    totpCode: "",
  },
};

const useConfirmIdentityFlow = ({
  onConfirmed,
  onStepChange,
  userEmail,
}: UseConfirmIdentityFlowProps) => {
  const [method, setMethod] = useState<MethodAuth>(METHOD_AUTH.TOTP);
  const [totpCode, setTotpCode] = useState("");
  const [backupCode, setBackupCode] = useState("");

  const twoFactorFormRef = useRef<HTMLFormElement>(null);
  const hasConfirmedRef = useRef(false);

  const confirmIdentityInitialState: ConfirmIdentityState = useMemo(
    () => ({
      status: FORM_STATUS.IDLE,
      values: {
        email: userEmail,
        password: "",
      },
    }),
    [userEmail],
  );

  const [confirmIdentityState, confirmIdentityFormAction, isConfirming] =
    useActionState(confirmIdentityAction, confirmIdentityInitialState);

  const [twoFactorState, twoFactorFormAction, isVerifyingTwoFactor] =
    useActionState<TwoFactorState, FormData>(
      verifyTwoFactorAction,
      twoFactorInitialState,
    );

  const step = useMemo<ConfirmIdentityStep>(() => {
    if (
      confirmIdentityState.status === FORM_STATUS.SUCCESS &&
      confirmIdentityState.data?.twoFactorRedirect
    ) {
      return CONFIRM_IDENTITY_STEP.TWO_FACTOR;
    }

    return CONFIRM_IDENTITY_STEP.PASSWORD;
  }, [
    confirmIdentityState.data?.twoFactorRedirect,
    confirmIdentityState.status,
  ]);

  const previousStepRef = useRef<ConfirmIdentityStep>(step);

  useEffect(() => {
    if (previousStepRef.current === step) {
      return;
    }

    previousStepRef.current = step;
    onStepChange?.(step);
  }, [onStepChange, step]);

  useEffect(() => {
    if (confirmIdentityState.status !== FORM_STATUS.SUCCESS) {
      return;
    }

    if (confirmIdentityState.data?.twoFactorRedirect) {
      return;
    }

    if (!hasConfirmedRef.current) {
      hasConfirmedRef.current = true;
      onConfirmed();
    }
  }, [
    confirmIdentityState.data?.twoFactorRedirect,
    confirmIdentityState.status,
    onConfirmed,
  ]);

  useEffect(() => {
    if (
      twoFactorState.status !== FORM_STATUS.SUCCESS ||
      hasConfirmedRef.current
    ) {
      return;
    }

    hasConfirmedRef.current = true;
    onConfirmed();
  }, [onConfirmed, twoFactorState.status]);

  const isBackupMethod = method === METHOD_AUTH.BACKUP;

  const handleToggleMethod = () => {
    setMethod((current) =>
      current === METHOD_AUTH.TOTP ? METHOD_AUTH.BACKUP : METHOD_AUTH.TOTP,
    );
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
      confirmIdentityFormAction,
      twoFactorFormAction,
    },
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
  };
};

export { useConfirmIdentityFlow };