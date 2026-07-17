import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { FormErrors } from "@/components/common/form-errors";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getTwoFactorBackupCodes } from "@/features/settings/security/two-factor/queries/get-two-factor-backup-codes";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settingsRecoveryCodes");

const RecoveryCodesPage = async () => {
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

  const { backupCodes, error } = await getTwoFactorBackupCodes({
    userId: session.user.id,
  });

  return (
    <main className="flex max-w-3xl flex-col gap-8">
      <SettingsSection title={t("recovery_codes")}>
        <div className="flex flex-col gap-4">
          <p className="text-xs/relaxed text-muted-foreground">{t("recovery_codes_description")}</p>
          {error ? (
            <FormErrors formError={error} />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {backupCodes.map((code) => (
                <code className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs" key={code}>
                  {code}
                </code>
              ))}
            </div>
          )}
        </div>
      </SettingsSection>
    </main>
  );
};

export default RecoveryCodesPage;
