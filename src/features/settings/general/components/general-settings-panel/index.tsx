import {
  CoreBell,
  CoreCircleCheck,
  CoreEnvelope,
  CoreGear,
  CoreGlobe,
  CoreKey,
  CorePalette,
  CoreShieldCheck,
  CoreUser,
} from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { AppPreferences } from "@/components/common/app-preferences";
import { Badge } from "@/components/ui/badge";
import { SettingsRow } from "@/features/settings/components/settings-row";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/auth/client";

interface GeneralSettingsPanelProps {
  user: User;
  security: {
    hasPassword: boolean;
    passwordUpdatedAt: Date | string | null;
  };
}

const formatDate = (date: Date | string | null | undefined, locale: string) => {
  if (!date) return null;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
  }).format(new Date(date));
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
  const passwordUpdatedAt = formatDate(security.passwordUpdatedAt, locale);

  return (
    <main className="flex max-w-4xl flex-col gap-16">
      <SettingsSection title={t("general.profile.title")}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarImage src={user.image ?? ""} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs/relaxed text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <SettingsRow
              icon={<CoreUser className="size-3.5" aria-hidden="true" />}
              title={t("general.profile.name")}
              description={user.name}
            />
            <SettingsRow
              icon={<CoreEnvelope className="size-3.5" aria-hidden="true" />}
              title={t("general.profile.email")}
              description={user.email}
              action={
                <Badge variant={user.emailVerified ? "default" : "outline"}>
                  {user.emailVerified
                    ? t("general.profile.email_verified")
                    : t("general.profile.email_unverified")}
                </Badge>
              }
            />
          </div>

          {memberSince && (
            <p className="text-xs/relaxed text-muted-foreground">
              {t("general.profile.member_since", { date: memberSince })}
            </p>
          )}
        </div>
      </SettingsSection>

      <SettingsSection title={t("general.preferences.title")}>
        <div className="grid gap-6 md:grid-cols-2">
          <SettingsRow
            icon={<CoreGlobe className="size-3.5" aria-hidden="true" />}
            title={t("general.preferences.language")}
            description={t("general.preferences.language_description")}
          />
          <SettingsRow
            icon={<CorePalette className="size-3.5" aria-hidden="true" />}
            title={t("general.preferences.theme")}
            description={t("general.preferences.theme_description")}
            action={<AppPreferences className="static rounded-md bg-transparent p-0" />}
          />
        </div>
      </SettingsSection>

      <SettingsSection title={t("general.security.title")}>
        <div className="flex flex-col gap-4">
          <SettingsRow
            icon={<CoreShieldCheck className="size-3.5" aria-hidden="true" />}
            title={t("general.security.email")}
            description={user.emailVerified ? t("general.security.email_ok") : t("general.security.email_pending")}
            action={
              user.emailVerified ? (
                <CoreCircleCheck className="size-4 text-green-500" aria-hidden="true" />
              ) : null
            }
          />
          <SettingsRow
            icon={<CoreKey className="size-3.5" aria-hidden="true" />}
            title={t("general.security.password")}
            description={
              security.hasPassword
                ? t("general.security.password_ok", { date: passwordUpdatedAt ?? t("common.unknown") })
                : t("general.security.password_missing")
            }
          />
          <SettingsRow
            icon={<CoreGear className="size-3.5" aria-hidden="true" />}
            title={t("general.security.two_factor")}
            description={user.twoFactorEnabled ? t("general.security.two_factor_ok") : t("general.security.two_factor_missing")}
          />
        </div>
      </SettingsSection>

      <SettingsSection title={t("general.notifications.title")}>
        <SettingsRow
          icon={<CoreBell className="size-3.5" aria-hidden="true" />}
          title={t("general.notifications.security_alerts")}
          description={t("general.notifications.security_alerts_description")}
          action={<Badge>{t("general.notifications.enabled")}</Badge>}
        />
      </SettingsSection>
    </main>
  );
};

export { GeneralSettingsPanel };
