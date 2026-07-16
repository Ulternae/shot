"use client";

import { CoreArrowsRotate, CoreCircleInfo } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

const CaptureHistoryError = ({ reset }: { reset: () => void }) => {
  const t = useTranslations("capture.history");

  return (
    <main className="mx-auto grid min-h-[28rem] w-full min-w-0 max-w-full place-items-center px-4 py-10 text-center xl:max-w-6xl">
      <div className="grid max-w-sm justify-items-center gap-3">
        <CoreCircleInfo
          className="size-5 text-destructive"
          aria-hidden="true"
        />
        <div>
          <h1 className="font-medium text-foreground">{t("list_error")}</h1>
          <p className="mt-1 text-xs/relaxed text-muted-foreground">
            {t("list_error_description")}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={reset}>
          <CoreArrowsRotate aria-hidden="true" />
          {t("retry_list")}
        </Button>
      </div>
    </main>
  );
};

export default CaptureHistoryError;
