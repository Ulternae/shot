import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireFreshSession } from "@/features/settings/guards/require-fresh-session";
import { getUserSecurityState } from "@/features/settings/queries/get-user-security-state";
import { PasswordSettingsForm } from "@/features/settings/security/password/components/password-settings-form";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settingsPassword");

const PasswordSettingsPage = async () => {
  const [{ session, isFresh }, locale] = await Promise.all([
    requireFreshSession(),
    getLocale(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const security = await getUserSecurityState({ userId: session.user.id });

  return (
    <PasswordSettingsForm
      hasPassword={security.hasPassword}
      isFresh={isFresh}
      userEmail={session.user.email}
    />
  );
};

export default PasswordSettingsPage;
