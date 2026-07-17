import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";
import { SecuritySettingsPanel } from "@/features/settings/security/components/security-settings-panel";
import { getUserActiveSessions } from "@/features/settings/queries/get-user-active-sessions";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settingsSecurity");

const SettingsSecurityPage = async () => {
  const [session, locale] = await Promise.all([
    getCurrentSession(),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const [activeSessions, security] = await Promise.all([
    getUserActiveSessions(),
    getUserSecurityState({ userId: session.user.id }),
  ]);

  return (
    <SecuritySettingsPanel
      session={session}
      activeSessions={activeSessions}
      security={security}
    />
  );
};

export default SettingsSecurityPage;
