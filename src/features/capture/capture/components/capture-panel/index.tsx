"use client";

import { CoreCamera } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import type { User } from "@/lib/auth/client";
import { useAppStore } from "@/store/app/app.provider";
import type { CaptureMember } from "../../types/capture-member.types";
import { CaptureBlockedState } from "../capture-blocked-state";
import { CaptureCameraCard } from "../capture-camera-card";
import { CaptureDetailsPanel } from "../capture-details-panel";
import { CaptureOrganizationRequired } from "../capture-organization-required";
import { CaptureQueuePanel } from "../capture-queue-panel";
import { CaptureProvider } from "../../store/capture.provider";
import { CaptureCameraState } from "../capture-camera-state";

interface CapturePanelProps {
  canCreateCaptures: boolean;
  members: CaptureMember[];
  user: User;
}

const CapturePanel = ({ canCreateCaptures, members, user }: CapturePanelProps) => {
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
      members={members}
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
    <main className="@container/capture-workspace mx-auto flex h-full w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <CoreCamera className="size-3.5 text-primary" aria-hidden="true" />
          <h1 className="border-l border-border pl-2 text-xs font-semibold">{t("title")}</h1>
        </div>
        <p className="max-w-2xl text-xs/relaxed text-muted-foreground">{t("description")}</p>
      </header>

      <section className="grid min-h-[468px] @4xl/capture-workspace:grid-cols-[3fr_2fr]">
        <CaptureCameraCard />
        <CaptureDetailsPanel />
      </section>

      <CaptureCameraState />

      <CaptureQueuePanel />
    </main>
  );
};

export { CapturePanel };
