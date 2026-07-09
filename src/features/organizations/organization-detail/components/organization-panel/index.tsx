"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { OrganizationDetail } from "@/features/organizations/organization-detail/queries/get-organization-detail";
import { DataTable } from "@/components/ui/data-table";
import { getOrganizationPanelColumns } from "./datatable/organization-panel.columns";
import { OrganizationAddMemberPopover } from "./organization-add-member-popover";

interface OrganizationPanelProps {
  data: OrganizationDetail;
}

const OrganizationPanel = ({ data }: OrganizationPanelProps) => {
  const t = useTranslations("organizations.detail");
  const columns = getOrganizationPanelColumns({
    organizationId: data.organization.id,
    canManageMembers: data.access.canManageMembers,
  });

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-16 max-sm:py-10 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-4 max-sm:items-stretch">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              {data.organization.name}
            </h2>
            <Badge variant="secondary">
              {t("members_count", { count: data.members.length })}
            </Badge>
          </div>
          <p className="mt-1 text-xs/relaxed text-muted-foreground">
            {t("members_description")}
          </p>
        </div>
        {data.access.canManageMembers && (
          <OrganizationAddMemberPopover
            organizationId={data.organization.id}
            availableUsers={data.availableUsers}
          />
        )}
      </header>
      <section className="flex flex-col gap-4 overflow-x-auto overflow-y-hidden">
        <DataTable
          columns={columns}
          data={data.members}
          searchableColumns={["user.email", "user.name"]}
        />
      </section>
    </main>
  );
};

export { OrganizationPanel };
