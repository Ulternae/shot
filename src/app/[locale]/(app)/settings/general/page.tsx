import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/lib/auth/auth";
import { GeneralSettingsPanel } from "@/features/settings/general/components/general-settings-panel";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";
import { getNotificationPreferences } from "@/lib/server/notifications/notification-preferences.server";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settingsGeneral");

const SettingsGeneralPage = async () => {
  const headersList = await headers();
  const [locale, session] = await Promise.all([
    getLocale(),
    auth.api.getSession({
      headers: headersList,
    }),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const [notificationPreferences, security] = await Promise.all([
    getNotificationPreferences({ userId: session.user.id }),
    getUserSecurityState({ userId: session.user.id }),
  ]);

  return (
    <GeneralSettingsPanel
      notificationPreferences={notificationPreferences}
      user={session.user}
      security={security}
    />
  );
};

export default SettingsGeneralPage;
