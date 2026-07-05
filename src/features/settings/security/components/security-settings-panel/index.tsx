import {
  CoreCircleCheck,
  CoreEnvelope,
  CoreKey,
  CoreMobile,
  CoreShield,
  CoreShieldCheck,
} from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ListSessions } from "@/lib/auth/auth";
import { Button } from "@/components/ui/button";
import { SettingsPageHeader } from "@/features/settings/components/settings-page-header";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SessionRevokeButton } from "@/features/settings/security/components/session-revoke-button";
import { SettingsStatusCard } from "@/features/settings/security/components/settings-status-card";
import { SessionsRevokeDialog } from "@/features/settings/security/components/sessions-revoke-dialog";
import { getSessionDisplay } from "@/features/settings/security/sessions/session-display";
import { UserSecurity } from "@/features/settings/queries/get-user-security-state";
import { Session } from "@/lib/auth/client";

interface SecuritySettingsPanelProps {
  security: UserSecurity;
  session: Session;
  listSessions: ListSessions;
}

const SecuritySettingsPanel = async ({
  security,
  session,
  listSessions,
}: SecuritySettingsPanelProps) => {
  const t = await getTranslations("settings");
  const locale = await getLocale();
  const currentToken = session.session.token;

  return (
    <main className="flex w-full max-w-5xl flex-col gap-12">
      <SettingsPageHeader
        icon={<CoreShield aria-hidden="true" />}
        title={t("security.title")}
        description={t("security.description")}
      />

      <SettingsSection title={t("security.overview.title")} className="w-full">
        <section className="grid w-full gap-3 md:grid-cols-3">
          <SettingsStatusCard
            icon={<CoreKey aria-hidden="true" />}
            title={t("security.overview.password.title")}
            description={
              security.hasPassword
                ? t("security.overview.password.enabled")
                : t("security.overview.password.missing")
            }
            status={
              security.hasPassword
                ? t("common.configured")
                : t("common.required")
            }
            tone={security.hasPassword ? "success" : "warning"}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/settings/security/password">
                  {security.hasPassword
                    ? t("security.overview.password.update")
                    : t("security.overview.password.create")}
                </Link>
              </Button>
            }
          />
          <SettingsStatusCard
            icon={<CoreEnvelope aria-hidden="true" />}
            title={t("security.overview.email.title")}
            description={
              session.user.emailVerified
                ? t("security.overview.email.verified")
                : t("security.overview.email.unverified")
            }
            status={
              session.user.emailVerified
                ? t("common.verified")
                : t("common.pending")
            }
            tone={session.user.emailVerified ? "success" : "warning"}
          />
          <SettingsStatusCard
            icon={<CoreShieldCheck aria-hidden="true" />}
            title={t("security.overview.two_factor.title")}
            description={
              session.user.twoFactorEnabled
                ? t("security.overview.two_factor.enabled")
                : t("security.overview.two_factor.disabled")
            }
            status={
              session.user.twoFactorEnabled
                ? t("common.enabled")
                : t("common.disabled")
            }
            tone={session.user.twoFactorEnabled ? "success" : "warning"}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/settings/security/2fa">
                  {session.user.twoFactorEnabled
                    ? t("security.overview.two_factor.manage")
                    : t("security.overview.two_factor.enable")}
                </Link>
              </Button>
            }
          />
        </section>
      </SettingsSection>

      <SettingsSection title={t("security.sessions.title")} className="w-full">
        <div className="contents">
          <div className="flex justify-end">
            <SessionsRevokeDialog />
          </div>

          <section className="flex flex-col">
            {listSessions.map((item) => {
              const isCurrent = item.token === currentToken;
              const display = getSessionDisplay({
                labels: {
                  desktop: t("security.sessions.desktop"),
                  mobile: t("security.sessions.mobile"),
                  tablet: t("security.sessions.tablet"),
                  unknownBrowser: t("security.sessions.unknown_browser"),
                  unknownCountry: t("security.sessions.unknown_device"),
                  unknownOs: t("security.sessions.unknown_os"),
                },
                locale,
                session: item,
              });
              const description = [display.countryName, display.relativeTime]
                .filter(Boolean)
                .join(" · ");

              return (
                <section
                  key={item.id}
                  className="flex justify-between gap-2 items-center py-4 border-b border-border"
                >
                  {isCurrent ? (
                    <CoreCircleCheck
                      className="size-3.5 text-green-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <CoreMobile className="size-3.5" aria-hidden="true" />
                  )}
                  <section className="flex-1">
                    <h3 className="truncate font-medium text-xs">
                      {display.title}
                    </h3>
                    <p className="text-muted-foreground truncate text-xs">
                      {description || t("security.sessions.unknown_device")}
                    </p>
                  </section>
                  {isCurrent ? (
                    <span className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
                      {t("security.sessions.active")}
                    </span>
                  ) : (
                    <SessionRevokeButton token={item.token} />
                  )}
                </section>
              );
            })}
          </section>
        </div>
      </SettingsSection>
    </main>
  );
};

export { SecuritySettingsPanel };
