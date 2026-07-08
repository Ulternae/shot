import { OrganizationPanel } from "@/features/organizations/organization-detail/components/organization-panel";
import { getOrganizationDetail } from "@/features/organizations/organization-detail/queries/get-organization-detail";

interface OrganizationDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

const OrganizationDetailPage = async ({ params }: OrganizationDetailPageProps) => {
  const { id } = await params;

  const data = await getOrganizationDetail({ organizationId: id });

  return <OrganizationPanel data={data} />;
};

export default OrganizationDetailPage;
