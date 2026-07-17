import { CreateOrganizationPanel } from "@/features/organizations/create-organization/components/create-organization-panel";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("organizationNew");

const NewOrganizationPage = () => {
  return <CreateOrganizationPanel />;
};

export default NewOrganizationPage;
