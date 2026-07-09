import {
  CoreEnvelope,
  CoreKey,
  CoreShield,
  CoreShieldCheck,
} from "@zcorvus/core-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SettingsPageHeader } from "@/features/settings/components/settings-page-header";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SecuritySessionsSection } from "@/features/settings/security/components/security-sessions-section";
import { SettingsStatusCard } from "@/features/settings/security/components/settings-status-card";
import type { UserSecurity } from "@/features/settings/queries/get-user-security-state";
import type { Session } from "@/lib/auth/client";
import type { UserActiveSessions } from "@/features/settings/queries/get-user-active-sessions";

interface SecuritySettingsPanelProps {
  security: UserSecurity;
  session: Session;
  activeSessions: UserActiveSessions;
}

const SecuritySettingsPanel = async ({
  security,
  session,
  activeSessions,
}: SecuritySettingsPanelProps) => {
  const t = await getTranslations("settings");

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
        <SecuritySessionsSection
          activeSessions={activeSessions}
          session={session}
        />
      </SettingsSection>
    </main>
  );
};

export { SecuritySettingsPanel };
