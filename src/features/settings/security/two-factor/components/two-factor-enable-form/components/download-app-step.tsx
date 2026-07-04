"use client";

import type { ComponentType } from "react";
import { useTranslations } from "next-intl";
import { BruAppStoreIos, BruGooglePlay } from "@zcorvus/bru-react";
import { CoreAngleRight } from "@zcorvus/core-react";
import { Button } from "@/components/ui/button";
import { StepHeader } from "./step-header";

const authenticatorApps = [
  {
    href: "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2",
    icon: BruGooglePlay,
    labelKey: "google_play_store",
    metaKey: "download_from",
  },
  {
    href: "https://apps.apple.com/app/google-authenticator/id388497605",
    icon: BruAppStoreIos,
    labelKey: "apple_app_store",
    metaKey: "download_from",
  },
] as const;

interface DownloadAppStepProps {
  onNext: () => void;
  stepNumber: number;
}

interface StoreLinkProps {
  href: string;
  icon: ComponentType<{ "aria-hidden"?: boolean; className?: string }>;
  label: string;
  meta: string;
}

const StoreLink = ({ href, icon: Icon, label, meta }: StoreLinkProps) => (
  <a
    className="group flex items-center gap-2 rounded-lg border border-border bg-card/40 px-3 py-3 transition-colors hover:border-primary/60 hover:bg-primary/5"
    href={href}
    rel="noreferrer"
    target="_blank"
  >
    <Icon className="size-6 shrink-0" aria-hidden={true} />
    <span className="min-w-0 flex-1">
      <span className="block text-[0.625rem] uppercase leading-none text-muted-foreground">
        {meta}
      </span>
      <span className="block text-sm font-semibold leading-tight">{label}</span>
    </span>
    <CoreAngleRight className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
  </a>
);

const DownloadAppStep = ({ onNext, stepNumber }: DownloadAppStepProps) => {
  const t = useTranslations("settings.security.two_factor");
  const common = useTranslations("common.actions");

  return (
    <>
      <section className="flex flex-col gap-10 max-w-xl">
        <StepHeader
          number={stepNumber}
          title={t("download_app")}
          description={t("download_app_description")}
        />

        <div className="grid gap-3 ">
          {authenticatorApps.map((app) => (
            <StoreLink
              href={app.href}
              icon={app.icon}
              key={app.href}
              label={t(app.labelKey)}
              meta={t(app.metaKey)}
            />
          ))}
        </div>
      </section>
      <footer className="flex justify-end">
        <Button
          type="button"
          size="icon"
          onClick={onNext}
          aria-label={common("next")}
        >
          <CoreAngleRight />
        </Button>
      </footer>
    </>
  );
};

export { DownloadAppStep };
