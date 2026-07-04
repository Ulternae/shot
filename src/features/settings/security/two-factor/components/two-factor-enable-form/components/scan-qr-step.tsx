"use client";

import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { CoreAngleRight, CoreClipboard } from "@zcorvus/core-react";
import { Button } from "@/components/ui/button";
import { StepHeader } from "./step-header";

interface ScanQrStepProps {
  canContinue: boolean;
  manualKey: string;
  onCopyManualKey: () => void;
  onNext: () => void;
  stepNumber: number;
  totpURI: string;
}

const ScanQrStep = ({
  canContinue,
  manualKey,
  onCopyManualKey,
  onNext,
  stepNumber,
  totpURI,
}: ScanQrStepProps) => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");

  return (
    <>
      <section className="flex max-w-xl flex-col gap-10">
        <StepHeader
          number={stepNumber}
          title={t("scan_qr")}
          description={t("scan_qr_description")}
        />

        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
          <div className="flex size-52 min-w-52 items-center justify-center bg-white p-4">
            <QRCodeSVG value={totpURI} className="size-full" />
          </div>

          <button
            type="button"
            className="flex max-w-full items-center gap-2 rounded-md border border-border bg-card/40 px-3 py-2 text-xs font-semibold transition-colors hover:border-primary/60 hover:bg-primary/5"
            onClick={onCopyManualKey}
            aria-label={t("copy_secret")}
            disabled={!manualKey}
          >
            <span className="truncate max-w-[200px]">{manualKey}</span>
            <CoreClipboard className="size-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
      <div className="flex justify-end">
        <Button
          type="button"
          size="icon"
          disabled={!canContinue}
          onClick={onNext}
          aria-label={common("next")}
        >
          <CoreAngleRight aria-hidden="true" />
        </Button>
      </div>
    </>
  );
};

export { ScanQrStep };
