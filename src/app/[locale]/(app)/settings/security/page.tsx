import { headers } from "next/headers";
import { CoreCircleCheck, CoreClock, CoreEnvelope, CoreKey, CoreLock, CoreMobile, CoreShieldCheck } from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect, Link } from "@/i18n/navigation";
import { auth } from "@/lib/auth/auth";
import { Button } from "@/components/ui/button";
import { SettingsRow } from "@/features/settings/components/settings-row";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SettingsStatusCard } from "@/features/settings/security/components/settings-status-card";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";

type ListedSession = {
  id: string;
  token?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  expiresAt?: Date | string;
  ipAddress?: string | null;
  userAgent?: string | null;
};

const formatDateTime = (date: Date | string | null | undefined, locale: string) => {
  if (!date) return null;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

const SettingsSecurityPage = async () => {
  const [session, t, locale] = await Promise.all([
    getCurrentSession(),
    getTranslations("settings"),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const [security, sessions] = await Promise.all([
    getUserSecurityState({ userId: session.user.id }),
    auth.api.listSessions({ headers: await headers() }),
  ]);

  const listedSessions = sessions as ListedSession[];
  const currentToken = session.session.token;

  return (
    <main className="flex max-w-5xl flex-col gap-12">
      <section className="flex flex-wrap gap-3">
        <SettingsStatusCard
          icon={<CoreKey aria-hidden="true" />}
          title={t("security.overview.password.title")}
          description={security.hasPassword ? t("security.overview.password.enabled") : t("security.overview.password.missing")}
          status={security.hasPassword ? t("common.configured") : t("common.required")}
          tone={security.hasPassword ? "success" : "warning"}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/settings/security/password">
                {security.hasPassword ? t("security.overview.password.update") : t("security.overview.password.create")}
              </Link>
            </Button>
          }
        />
        <SettingsStatusCard
          icon={<CoreEnvelope aria-hidden="true" />}
          title={t("security.overview.email.title")}
          description={session.user.emailVerified ? t("security.overview.email.verified") : t("security.overview.email.unverified")}
          status={session.user.emailVerified ? t("common.verified") : t("common.pending")}
          tone={session.user.emailVerified ? "success" : "warning"}
        />
        <SettingsStatusCard
          icon={<CoreShieldCheck aria-hidden="true" />}
          title={t("security.overview.two_factor.title")}
          description={session.user.twoFactorEnabled ? t("security.overview.two_factor.enabled") : t("security.overview.two_factor.disabled")}
          status={session.user.twoFactorEnabled ? t("common.enabled") : t("common.disabled")}
          tone={session.user.twoFactorEnabled ? "success" : "warning"}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/settings/security/2fa">
                {session.user.twoFactorEnabled ? t("security.overview.two_factor.manage") : t("security.overview.two_factor.enable")}
              </Link>
            </Button>
          }
        />
      </section>

      <SettingsSection title={t("security.sessions.title")}>
        <div className="flex flex-col gap-4">
          {listedSessions.map((item) => {
            const isCurrent = item.token === currentToken;
            const updatedAt = formatDateTime(item.updatedAt ?? item.createdAt, locale);

            return (
              <SettingsRow
                key={item.id}
                icon={isCurrent ? <CoreCircleCheck className="size-3.5 text-green-500" aria-hidden="true" /> : <CoreMobile className="size-3.5" aria-hidden="true" />}
                title={isCurrent ? t("security.sessions.current") : t("security.sessions.device")}
                description={item.userAgent ?? t("security.sessions.unknown_device")}
                meta={
                  <p className="mt-1 flex items-center gap-1 text-[0.625rem] text-muted-foreground">
                    <CoreClock className="size-3" aria-hidden="true" />
                    {updatedAt ? t("security.sessions.last_seen", { date: updatedAt }) : t("security.sessions.no_activity")}
                    {item.ipAddress ? ` · ${item.ipAddress}` : ""}
                  </p>
                }
                action={
                  isCurrent ? (
                    <span className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">{t("security.sessions.active")}</span>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      <CoreLock aria-hidden="true" />
                      {t("security.sessions.revoke")}
                    </Button>
                  )
                }
              />
            );
          })}
        </div>
      </SettingsSection>
    </main>
  );
};

export default SettingsSecurityPage;
