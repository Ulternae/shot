"use client";

import { CoreCamera } from "@zcorvus/core-react";
import { CaptureCameraCard } from "../capture-camera-card";
import { useTranslations } from "next-intl";
import { User } from "@/lib/auth/client";
import { CaptureCameraState } from "../capture-camera-state";
import { CaptureCameraDetail } from "../capture-camera-detail";

interface CapturePanelProps {
  canCreateCaptures: boolean;
  user: User;
}

const CapturePanel = ({ canCreateCaptures, user }: CapturePanelProps) => {
  const t = useTranslations("capture");

  return (
    <main className="mx-auto flex w-full h-full max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <CoreCamera className="size-3.5 text-primary" aria-hidden="true" />
          <h1 className="border-l border-border pl-2 text-xs font-semibold">
            {t("title")}
          </h1>
        </div>
        <p className="max-w-2xl text-xs/relaxed text-muted-foreground">
          {t("description")}
        </p>
      </header>
      <section className="grid grid-cols-[3fr_2fr] h-full">
        <CaptureCameraCard />
        <CaptureCameraDetail />
      </section>
      <section>
        <CaptureCameraState />
      </section>
    </main>
  );
};

export { CapturePanel };
