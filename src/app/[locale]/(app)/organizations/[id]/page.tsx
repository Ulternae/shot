import type { Metadata } from "next";
import { OrganizationPanel } from "@/features/organizations/organization-detail/components/organization-panel";
import { getOrganizationDetail } from "@/features/organizations/organization-detail/queries/get-organization-detail";
import { getPageMetadata } from "@/lib/metadata/page-metadata";

interface OrganizationDetailPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

const generateMetadata = async ({ params }: OrganizationDetailPageProps): Promise<Metadata> => {
  const { id, locale } = await params;
  const data = await getOrganizationDetail({ organizationId: id });

  return getPageMetadata({
    key: "organizationDetail",
    locale,
    values: { organizationName: data.organization.name },
  });
};

const OrganizationDetailPage = async ({ params }: OrganizationDetailPageProps) => {
  const { id } = await params;

  const data = await getOrganizationDetail({ organizationId: id });

  return <OrganizationPanel data={data} />;
};

export { generateMetadata };
export default OrganizationDetailPage;
