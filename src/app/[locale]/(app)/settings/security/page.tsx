import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/lib/auth/auth";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";
import { SecuritySettingsPanel } from "@/features/settings/security/components/security-settings-panel";

const SettingsSecurityPage = async () => {
  const [session, locale] = await Promise.all([
    getCurrentSession(),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const [security, sessions] = await Promise.all([
    getUserSecurityState({ userId: session.user.id }),
    auth.api.listSessions({ headers: await headers() }),
  ]);

  const listedSessions = sessions;

  return (
    <SecuritySettingsPanel
      session={session}
      security={security}
      listSessions={listedSessions}
    />
  );
};

export default SettingsSecurityPage;
