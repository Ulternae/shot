"use client";

import { CoreCircleCheck, CoreMobile, CoreShield } from "@zcorvus/core-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ConfirmIdentityDialog } from "@/features/settings/security/confirm-identity/components/confirm-identity-dialog";
import { useRouter } from "@/i18n/navigation";
import { SessionRevokeButton } from "@/features/settings/security/components/session-revoke-button";
import { SessionsRevokeDialog } from "@/features/settings/security/components/sessions-revoke-dialog";
import { getSessionDisplay } from "@/features/settings/security/sessions/session-display";
import type { UserActiveSessions } from "@/features/settings/queries/get-user-active-sessions";
import type { Session } from "@/lib/auth/client";

interface SecuritySessionsSectionProps {
  activeSessions: UserActiveSessions;
  session: Session;
}

const SecuritySessionsSection = ({
  activeSessions,
  session,
}: SecuritySessionsSectionProps) => {
  const t = useTranslations("settings.security.sessions");
  const locale = useLocale();
  const router = useRouter();

  const { status, sessions } = activeSessions;
  const currentToken = session.session.token;

  const handleRefresh = () => {
    router.refresh();
  };

  if (status === "fresh-required") {
    return (
      <section className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <CoreShield
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-warning"
          />
          <div className="min-w-0">
            <h3 className="font-medium text-xs">{t("fresh_required_title")}</h3>
            <p className="text-xs text-muted-foreground">
              {t("fresh_required_description")}
            </p>
          </div>
        </div>
        <ConfirmIdentityDialog
          title={t("fresh_required_title")}
          description={t("fresh_required_description")}
          userEmail={session.user.email}
          onConfirmed={handleRefresh}
          trigger={
            <Button type="button" size="sm" variant="outline">
              {t("confirm_identity")}
            </Button>
          }
        />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-4">
        <p className="text-xs text-muted-foreground">{t("load_error")}</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleRefresh}
        >
          {t("retry")}
        </Button>
      </section>
    );
  }

  return (
    <div className="contents">
      <div className="flex justify-end">
        <SessionsRevokeDialog />
      </div>

      {sessions.length === 0 ? (
        <section className="rounded-lg border border-border px-4 py-4 text-xs text-muted-foreground">
          {t("empty")}
        </section>
      ) : (
        <section className="flex flex-col">
          {sessions.map((item) => {
            const isCurrent = item.token === currentToken;
            const display = getSessionDisplay({
              labels: {
                desktop: t("desktop"),
                mobile: t("mobile"),
                tablet: t("tablet"),
                unknownBrowser: t("unknown_browser"),
                unknownCountry: t("unknown_device"),
                unknownOs: t("unknown_os"),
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
                className="flex items-center justify-between gap-2 border-b border-border py-4"
              >
                {isCurrent ? (
                  <CoreCircleCheck
                    className="size-3.5 text-green-500"
                    aria-hidden="true"
                  />
                ) : (
                  <CoreMobile className="size-3.5" aria-hidden="true" />
                )}
                <section className="min-w-0 flex-1">
                  <h3 className="truncate font-medium text-xs">
                    {display.title}
                  </h3>
                  <p className="truncate text-xs text-muted-foreground">
                    {description || t("unknown_device")}
                  </p>
                </section>
                {isCurrent ? (
                  <span className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
                    {t("active")}
                  </span>
                ) : (
                  <SessionRevokeButton
                    token={item.token}
                    onRevoked={handleRefresh}
                  />
                )}
              </section>
            );
          })}
        </section>
      )}
    </div>
  );
};

export { SecuritySessionsSection };
