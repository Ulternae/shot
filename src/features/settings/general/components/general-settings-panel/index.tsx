import {
  CoreEnvelope,
  CoreKey,
  CoreShieldCheck,
  CoreSliders,
} from "@zcorvus/core-react";
import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { AppPreferences } from "@/components/common/app-preferences";
import { Badge } from "@/components/ui/badge";
import { SettingsPageHeader } from "@/features/settings/components/settings-page-header";
import type { User } from "@/lib/auth/client";

interface GeneralSettingsPanelProps {
  user: User;
  security: {
    hasPassword: boolean;
    passwordUpdatedAt: Date | string | null;
  };
}

interface SectionShellProps {
  children: ReactNode;
  description: string;
  title: string;
}

interface DetailItemProps {
  label: string;
  value: ReactNode;
}

interface SecurityItemProps {
  icon: ReactNode;
  label: string;
  status: string;
}

const formatDate = (date: Date | string | null | undefined, locale: string) => {
  if (!date) return null;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
  }).format(new Date(date));
};

const SectionShell = ({ children, description, title }: SectionShellProps) => (
  <section className="grid items-center gap-6 border-b border-border py-8 md:grid-cols-[minmax(12rem,0.75fr)_minmax(0,2fr)]">
    <header className="flex flex-col gap-1">
      <h2 className="w-fit rounded-md bg-muted/50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
        {title}
      </h2>
      <p className="max-w-xs px-3 text-xs/relaxed text-muted-foreground leading-tight">
        {description}
      </p>
    </header>
    <div>{children}</div>
  </section>
);

const DetailItem = ({ label, value }: DetailItemProps) => (
  <div>
    <p className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </p>
    <div className="text-xs/relaxed font-medium text-foreground">{value}</div>
  </div>
);

const SecurityItem = ({ icon, label, status }: SecurityItemProps) => (
  <div className="flex items-center gap-2">
    <span className="flex size-8 items-center justify-center rounded-md bg-muted/50 text-muted-foreground [&_svg]:size-3.5">
      {icon}
    </span>
    <div>
      <p className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <Badge variant="secondary">{status}</Badge>
    </div>
  </div>
);

const GeneralSettingsPanel = async ({
  user,
  security,
}: GeneralSettingsPanelProps) => {
  const [t, locale] = await Promise.all([
    getTranslations("settings"),
    getLocale(),
  ]);
  const memberSince = formatDate(user.createdAt, locale);

  return (
    <main className="flex w-full max-w-5xl flex-col">
      <SettingsPageHeader
        icon={<CoreSliders aria-hidden="true" />}
        title={t("general.title")}
        description={t("general.description")}
      />

      <SectionShell
        title={t("general.profile.title")}
        description={t("general.profile.description")}
      >
        <div className="grid gap-x-16 gap-y-6 md:grid-cols-2">
          <DetailItem label={t("general.profile.name")} value={user.name} />
          <DetailItem
            label={t("general.profile.role")}
            value={t("general.profile.role_value")}
          />
          <DetailItem label={t("general.profile.email")} value={user.email} />
          <DetailItem
            label={t("general.profile.member_since_label")}
            value={memberSince ?? t("common.unknown")}
          />
        </div>
      </SectionShell>

      <SectionShell
        title={t("general.preferences.title")}
        description={t("general.preferences.description")}
      >
        <div className="grid gap-x-16 gap-y-6 md:grid-cols-2">
          <DetailItem
            label={t("general.preferences.language")}
            value={t("general.preferences.current_language")}
          />
          <div className="flex items-center gap-2 md:justify-start">
            <AppPreferences className="static rounded-md bg-transparent p-0" />
          </div>
        </div>
      </SectionShell>

      <SectionShell
        title={t("general.security.title")}
        description={t("general.security.description")}
      >
        <div className="grid gap-x-16 gap-y-6 md:grid-cols-2">
          <SecurityItem
            icon={<CoreEnvelope aria-hidden="true" />}
            label={t("general.security.email")}
            status={
              user.emailVerified ? t("common.verified") : t("common.pending")
            }
          />
          <SecurityItem
            icon={<CoreKey aria-hidden="true" />}
            label={t("general.security.password")}
            status={
              security.hasPassword ? t("common.enabled") : t("common.disabled")
            }
          />
          <SecurityItem
            icon={<CoreShieldCheck aria-hidden="true" />}
            label={t("general.security.two_factor")}
            status={
              user.twoFactorEnabled ? t("common.enabled") : t("common.disabled")
            }
          />
        </div>
      </SectionShell>

      <SectionShell
        title={t("general.providers.title")}
        description={t("general.providers.description")}
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{t("general.providers.credential")}</Badge>
          <Badge variant="outline">{t("general.providers.google")}</Badge>
        </div>
      </SectionShell>
    </main>
  );
};

export { GeneralSettingsPanel };
