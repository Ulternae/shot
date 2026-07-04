"use client";

import { useTranslations } from "next-intl";
import { CoreArrowDown, CoreClipboard } from "@zcorvus/core-react";
import { Button } from "@/components/ui/button";
import { StepHeader } from "./step-header";

interface BackupCodesStepProps {
  backupCodes: string[];
  onCopy: () => void;
  onDownload: () => void;
  onFinish: () => void;
  stepNumber: number;
}

const BackupCodesStep = ({
  backupCodes,
  onCopy,
  onDownload,
  onFinish,
  stepNumber,
}: BackupCodesStepProps) => {
  const t = useTranslations("settings.security.two_factor");

  return (
    <>
      <section className="flex max-w-2xl flex-col gap-10">
        <StepHeader
          number={stepNumber}
          title={t("save_codes")}
          description={t("save_codes_description")}
        />

        <div className="grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
          {backupCodes.map((code) => (
            <code
              className="rounded-md bg-card px-3 py-2 text-center text-xs font-semibold"
              key={code}
            >
              {code}
            </code>
          ))}
        </div>

        <div className="flex max-w-xl items-center gap-3 border-t border-border pt-5">
          <div className="flex gap-2 justify-end w-full">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onCopy}
              aria-label={t("copy_codes")}
            >
              <CoreClipboard aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onDownload}
              aria-label={t("download_codes")}
            >
              <CoreArrowDown aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
      <Button
        type="button"
        className="w-fit self-end"
        size="lg"
        onClick={onFinish}
      >
        {t("finish")}
      </Button>
    </>
  );
};

export { BackupCodesStep };
