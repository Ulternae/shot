import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { CapturePanel } from "@/features/capture/capture/components/capture-panel";
import { getCaptureMembers } from "@/features/capture/capture/queries/get-capture-members";
import { getCurrentSession } from "@/features/settings/queries/get-current-session";
import { getOrganizationAccess } from "@/lib/auth/access/get-organization-access";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("capture");

const CapturePage = async () => {
  const [locale, session, access] = await Promise.all([getLocale(), getCurrentSession(), getOrganizationAccess()]);

  if (!session) {
    return redirect({ href: "/login", locale });
  }

  const organizationId = session.session.activeOrganizationId;
  const members = organizationId ? await getCaptureMembers({ organizationId }) : [];

  return <CapturePanel canCreateCaptures={access.canCreateCaptures} members={members} user={session.user} />;
};

export default CapturePage;
