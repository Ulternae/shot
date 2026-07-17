import { CoreKey, CoreShieldCheck } from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect, Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SettingsRow } from "@/features/settings/components/settings-row";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";
import { TwoFactorActiveOverview } from "@/features/settings/security/two-factor/components/two-factor-active-overview";
import { TwoFactorEnableForm } from "@/features/settings/security/two-factor/components/two-factor-enable-form";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settingsTwoFactor");

const TwoFactorSettingsPage = async () => {
  const [session, t, locale] = await Promise.all([
    getCurrentSession(),
    getTranslations("settings.security.two_factor"),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const security = await getUserSecurityState({ userId: session.user.id });

  if (!security.hasPassword || !session.user.emailVerified) {
    return (
      <main className="flex max-w-4xl flex-col gap-8">
        <header className="flex items-start gap-2">
          <CoreShieldCheck className="mt-0.5 size-5 text-yellow-500" aria-hidden="true" />
          <div>
            <h1 className="text-lg font-semibold">{t("required_title")}</h1>
            <p className="mt-1 max-w-xl text-xs/relaxed text-muted-foreground">{t("required_description")}</p>
          </div>
        </header>

        <SettingsSection title={t("title")}>
          <SettingsRow
            icon={<CoreKey className="size-3.5" aria-hidden="true" />}
            title={t("confirm_password")}
            description={t("required_description")}
            action={
              !security.hasPassword && (
                <Button asChild size="sm" variant="outline">
                  <Link href="/settings/security/password">{t("confirm_password")}</Link>
                </Button>
              )
            }
          />
        </SettingsSection>
      </main>
    );
  }

  return (
    <main className="mx-auto flex h-full w-full max-w-5xl flex-1 flex-col">
      {session.user.twoFactorEnabled ? <TwoFactorActiveOverview /> : <TwoFactorEnableForm />}
    </main>
  );
};

export default TwoFactorSettingsPage;
