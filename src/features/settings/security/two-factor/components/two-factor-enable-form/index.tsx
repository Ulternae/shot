"use client";

import { BackupCodesStep } from "./components/backup-codes-step";
import { ConfirmPasswordStep } from "./components/confirm-password-step";
import { DownloadAppStep } from "./components/download-app-step";
import { ScanQrStep } from "./components/scan-qr-step";
import { StepIndicator } from "./components/step-indicator";
import { VerifyCodeStep } from "./components/verify-code-step";
import { TWO_FACTOR_ENABLE_STEP, useTwoFactorEnableFlow } from "./hooks/use-two-factor-enable-flow";

const TwoFactorEnableForm = () => {
  const {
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
  } = useTwoFactorEnableFlow();

  const activeStepNumber = steps.findIndex((item) => item.active) + 1;
  const canScanQr = Boolean(setup?.totpURI);

  return (
    <div className="flex h-full w-[min(calc(100vw-24rem),64rem)] max-w-none flex-1 flex-col justify-between gap-10">
      <StepIndicator steps={steps} />

      {step === TWO_FACTOR_ENABLE_STEP.DOWNLOAD_APP && (
        <DownloadAppStep stepNumber={activeStepNumber} onNext={goNext} />
      )}

      {step === TWO_FACTOR_ENABLE_STEP.CONFIRM_PASSWORD && (
        <ConfirmPasswordStep
          action={enableAction}
          isPending={isEnabling}
          onBack={goBack}
          state={enableState}
          stepNumber={activeStepNumber}
        />
      )}

      {step === TWO_FACTOR_ENABLE_STEP.SCAN_QR && (
        <ScanQrStep
          canContinue={canScanQr}
          manualKey={manualKey}
          onCopyManualKey={copyManualKey}
          onNext={goNext}
          stepNumber={activeStepNumber}
          totpURI={setup?.totpURI ?? ""}
        />
      )}

      {step === TWO_FACTOR_ENABLE_STEP.VERIFY_CODE && (
        <VerifyCodeStep
          action={verifyAction}
          formRef={verifyFormRef}
          isPending={isVerifying}
          onBack={goBack}
          onCodeChange={handleCodeChange}
          onComplete={submitVerification}
          state={verifyState}
          stepNumber={activeStepNumber}
          totpCode={totpCode}
        />
      )}

      {step === TWO_FACTOR_ENABLE_STEP.BACKUP_CODES && (
        <BackupCodesStep
          backupCodes={backupCodes}
          onCopy={copyBackupCodes}
          onDownload={downloadBackupCodes}
          onFinish={finish}
          stepNumber={activeStepNumber}
        />
      )}

    </div>
  );
};

export { TwoFactorEnableForm };
