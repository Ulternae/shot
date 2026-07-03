import { CoreKey } from "@zcorvus/core-react";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";
import { PasswordSettingsForm } from "@/features/settings/security/password/components/password-settings-form";

const PasswordSettingsPage = async () => {
  const [session, t, locale] = await Promise.all([
    getCurrentSession(),
    getTranslations("settings.security.password"),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const security = await getUserSecurityState({ userId: session.user.id });

  return (
    <main className="flex max-w-4xl flex-col gap-10">
      <header className="flex items-start gap-2">
        <CoreKey className="mt-0.5 size-5 text-primary" aria-hidden="true" />
        <div>
          <h1 className="text-lg font-semibold">
            {security.hasPassword ? t("update_title") : t("set_title")}
          </h1>
          <p className="mt-1 max-w-xl text-xs/relaxed text-muted-foreground">{t("description")}</p>
        </div>
      </header>

      <SettingsSection title={t("title")}>
        <PasswordSettingsForm hasPassword={security.hasPassword} />
      </SettingsSection>
    </main>
  );
};

export default PasswordSettingsPage;
