import { CreateOrganizationPanel } from "@/features/organizations/create-organization/components/create-organization-panel";
import { OrganizationsPanel } from "@/features/organizations/organizations/components/organizations-panel";
import { getUserOrganizations } from "@/features/organizations/organizations/queries/get-user-organizations";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("organizations");

const OrganizationsPage = async () => {
  const { organizations } = await getUserOrganizations();

  if (organizations.length === 0) {
    return <CreateOrganizationPanel />;
  }

  return <OrganizationsPanel organizations={organizations} />;
};

export default OrganizationsPage;
