"use client";

import { CoreCamera } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import type { User } from "@/lib/auth/client";
import { useAppStore } from "@/store/app/app.provider";
import { CaptureBlockedState } from "../capture-blocked-state";
import { CaptureCameraCard } from "../capture-camera-card";
import { CaptureDetailsPanel } from "../capture-details-panel";
import { CaptureOrganizationRequired } from "../capture-organization-required";
import { PreparedCapturePanel } from "../prepared-capture-panel";
import { CaptureQueuePanel } from "../capture-queue-panel";
import { CaptureProvider } from "../../store/capture.provider";

interface CapturePanelProps {
  canCreateCaptures: boolean;
  user: User;
}

const CapturePanel = ({ canCreateCaptures, user }: CapturePanelProps) => {
  const activeOrganization = useAppStore((state) => state.activeOrganization);

  if (!activeOrganization) {
    return <CaptureOrganizationRequired />;
  }

  if (!canCreateCaptures) {
    return <CaptureBlockedState />;
  }

  return (
    <CaptureProvider
      key={`${activeOrganization.id}:${user.id}`}
      organizationId={activeOrganization.id}
      user={user}
    >
      <CapturePanelContent />
    </CaptureProvider>
  );
};

const CapturePanelContent = () => {
  const t = useTranslations("capture");

  return (
    <main className="mx-auto flex h-full w-full max-w-6xl flex-col gap-8 px-4 py-10">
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

      <section className="grid min-h-[26rem] lg:grid-cols-[3fr_2fr]">
        <CaptureCameraCard />
        <CaptureDetailsPanel />
      </section>

      <PreparedCapturePanel />
      <CaptureQueuePanel />
    </main>
  );
};

export { CapturePanel };
