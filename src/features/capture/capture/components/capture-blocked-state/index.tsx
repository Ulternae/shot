"use client";

import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { CoreCameraSlash } from "@zcorvus/core-react";

const CaptureBlockedState = () => {
  const t = useTranslations("capture.blocked");

  return (
    <main className="mx-auto flex h-full w-full max-w-3xl items-center px-4 py-8 sm:px-6 sm:py-16">
      <Card className="flex w-full flex-row items-center gap-3 p-4 sm:gap-5 sm:p-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-warning/10 text-warning">
          <CoreCameraSlash className="size-4" aria-hidden="true" />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-sm font-semibold">{t("title")}</h1>

          <p className="text-xs leading-tight text-muted-foreground">
            {t("description")}
          </p>
        </div>
      </Card>
    </main>
  );
};

export { CaptureBlockedState };
