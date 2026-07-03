import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/lib/auth/auth";
import { GeneralSettingsPanel } from "@/features/settings/general/components/general-settings-panel";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";

const SettingsGeneralPage = async () => {
  const locale = await getLocale();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const security = await getUserSecurityState({ userId: session.user.id });

  return (
    <GeneralSettingsPanel
      user={session.user}
      security={security}
    />
  );
};

export default SettingsGeneralPage;
