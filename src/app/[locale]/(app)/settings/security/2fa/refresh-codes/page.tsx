import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { TwoFactorRefreshCodesForm } from "@/features/settings/security/two-factor/components/two-factor-refresh-codes-form";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settingsRefreshCodes");

const RefreshCodesPage = async () => {
  const [session, t, locale] = await Promise.all([
    getCurrentSession(),
    getTranslations("settings.security.two_factor"),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  if (!session.user.twoFactorEnabled) {
    redirect({ href: "/settings/security/2fa", locale });
  }

  return (
    <main className="flex max-w-3xl flex-col gap-8">
      <SettingsSection title={t("refresh_codes")}>
        <TwoFactorRefreshCodesForm />
      </SettingsSection>
    </main>
  );
};

export default RefreshCodesPage;
