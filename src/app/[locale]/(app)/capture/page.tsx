import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { CapturePanel } from "@/features/capture/capture/components/capture-panel";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getOrganizationAccess } from "@/lib/auth/access/get-organization-access";

const CapturePage = async () => {
  const [locale, session, access] = await Promise.all([
    getLocale(),
    getCurrentSession(),
    getOrganizationAccess(),
  ]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    return redirect({ href: "/organizations", locale });
  }

  return (
    <CapturePanel
      canCreateCaptures={access.canCreateCaptures}
      organizationId={organizationId}
      userId={session.user.id}
    />
  );
};

export default CapturePage;
