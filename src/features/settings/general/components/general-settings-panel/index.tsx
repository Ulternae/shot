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
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SettingsPageHeader } from "@/features/settings/components/settings-page-header";
import { Link } from "@/i18n/navigation";
import type { User } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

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
  disabled?: boolean;
  href?: string;
  icon: ReactNode;
  label: string;
  status: string;
  tone?: "default" | "success" | "warning";
  tooltip: string;
}

interface NotificationItemProps {
  description: string;
  label: string;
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

const NotificationItem = ({ description, label }: NotificationItemProps) => (
  <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
    <div>
      <p className="text-xs font-medium text-foreground">{label}</p>
      <p className="text-xs/relaxed text-muted-foreground">{description}</p>
    </div>
    <Switch defaultChecked size="sm" aria-label={label} />
  </div>
);

const SecurityItemContent = ({
  disabled,
  icon,
  tone = "default",
}: Pick<SecurityItemProps, "disabled" | "icon" | "tone">) => (
  <span
    className={cn(
      "flex size-8 items-center justify-center rounded-md bg-muted/50 text-muted-foreground [&_svg]:size-3.5",
      tone === "default" && "text-foreground",
      tone === "success" && "text-success",
      tone === "warning" && "text-warning",
      disabled && "cursor-not-allowed opacity-60",
    )}
  >
    {icon}
  </span>
);

const SecurityItem = ({
  disabled = false,
  href,
  icon,
  label,
  status,
  tone,
  tooltip,
}: SecurityItemProps) => {
  const content = (
    <SecurityItemContent disabled={disabled} icon={icon} tone={tone} />
  );

  return (
    <div className="flex items-center gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          {href && !disabled ? (
            <Link
              href={href}
              className="rounded-md outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {content}
            </Link>
          ) : (
            <span className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              {content}
            </span>
          )}
        </TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>

      <div>
        <p className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <Badge variant="secondary">{status}</Badge>
      </div>
    </div>
  );
};

const GeneralSettingsPanel = async ({
  user,
  security,
}: GeneralSettingsPanelProps) => {
  const [t, locale] = await Promise.all([
    getTranslations("settings"),
    getLocale(),
  ]);
  const memberSince = formatDate(user.createdAt, locale);
  const canManageTwoFactor = user.emailVerified && security.hasPassword;
  const twoFactorTooltip = (() => {
    if (!user.emailVerified && !security.hasPassword) {
      return t("general.security.tooltips.two_factor_needs_email_password");
    }

    if (!user.emailVerified) {
      return t("general.security.tooltips.two_factor_needs_email");
    }

    if (!security.hasPassword) {
      return t("general.security.tooltips.two_factor_needs_password");
    }

    return user.twoFactorEnabled
      ? t("general.security.tooltips.two_factor_manage")
      : t("general.security.tooltips.two_factor_setup");
  })();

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
            href={user.emailVerified ? undefined : "/settings/security"}
            icon={<CoreEnvelope aria-hidden="true" />}
            label={t("general.security.email")}
            status={
              user.emailVerified ? t("common.verified") : t("common.pending")
            }
            tone={user.emailVerified ? "success" : "warning"}
            tooltip={
              user.emailVerified
                ? t("general.security.tooltips.email_verified")
                : t("general.security.tooltips.email_verify")
            }
          />
          <SecurityItem
            href="/settings/security/password"
            icon={<CoreKey aria-hidden="true" />}
            label={t("general.security.password")}
            status={
              security.hasPassword ? t("common.enabled") : t("common.disabled")
            }
            tone={security.hasPassword ? "default" : "warning"}
            tooltip={
              security.hasPassword
                ? t("general.security.tooltips.password_update")
                : t("general.security.tooltips.password_create")
            }
          />
          <SecurityItem
            disabled={!canManageTwoFactor}
            href="/settings/security/2fa"
            icon={<CoreShieldCheck aria-hidden="true" />}
            label={t("general.security.two_factor")}
            status={
              user.twoFactorEnabled ? t("common.enabled") : t("common.disabled")
            }
            tone={
              user.twoFactorEnabled
                ? "success"
                : canManageTwoFactor
                  ? "warning"
                  : "default"
            }
            tooltip={twoFactorTooltip}
          />
        </div>
      </SectionShell>

      <SectionShell
        title={t("general.notifications.title")}
        description={t("general.notifications.description")}
      >
        <div className="grid gap-4">
          <NotificationItem
            label={t("general.notifications.security_alerts")}
            description={t("general.notifications.security_alerts_description")}
          />
          <NotificationItem
            label={t("general.notifications.account_updates")}
            description={t("general.notifications.account_updates_description")}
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
