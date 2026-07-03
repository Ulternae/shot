import { CoreArrowsRotate, CoreClipboard, CoreShieldCheck, CoreXmark } from "@zcorvus/core-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SettingsStatusCard } from "@/features/settings/security/components/settings-status-card";

const TwoFactorActiveOverview = async () => {
  const t = await getTranslations("settings.security.two_factor");

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-start gap-2">
        <CoreShieldCheck className="mt-0.5 size-6 text-green-500" aria-hidden="true" />
        <div>
          <h1 className="text-lg font-semibold">{t("active_title")}</h1>
          <p className="mt-1 text-xs/relaxed text-muted-foreground">{t("active_description")}</p>
        </div>
      </header>

      <section className="flex flex-wrap gap-3">
        <SettingsStatusCard
          icon={<CoreClipboard aria-hidden="true" />}
          title={t("recovery_codes")}
          description={t("save_codes")}
          status={t("active_title")}
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/settings/security/2fa/recovery-codes">{t("recovery_codes")}</Link>
            </Button>
          }
        />
        <SettingsStatusCard
          icon={<CoreArrowsRotate aria-hidden="true" />}
          title={t("refresh_codes")}
          description={t("save_codes")}
          status={t("active_title")}
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/settings/security/2fa/refresh-codes">{t("refresh_codes")}</Link>
            </Button>
          }
        />
        <SettingsStatusCard
          icon={<CoreXmark aria-hidden="true" />}
          title={t("disable")}
          description={t("active_description")}
          status={t("active_title")}
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/settings/security/2fa/disable">{t("disable")}</Link>
            </Button>
          }
        />
      </section>
    </div>
  );
};

export { TwoFactorActiveOverview };
