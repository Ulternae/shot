"use client";

import { CoreXmark } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
} from "@/components/ui/sheet";
import { CaptureHistorySheetBody } from "./capture-history-sheet-body";

interface CaptureHistorySheetProps {
  onClose: () => void;
  publicId: null | string;
}

const CaptureHistorySheet = ({
  onClose,
  publicId,
}: CaptureHistorySheetProps) => {
  const t = useTranslations("capture.history");

  return (
    <Sheet
      open={Boolean(publicId)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl data-[side=right]:lg:max-w-2xl"
      >
        {publicId ? (
          <CaptureHistorySheetBody key={publicId} publicId={publicId} />
        ) : null}

        <SheetClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-4 right-4"
            aria-label={t("close_detail")}
          >
            <CoreXmark aria-hidden="true" />
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
};

export { CaptureHistorySheet };
