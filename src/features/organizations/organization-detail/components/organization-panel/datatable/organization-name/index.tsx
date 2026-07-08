import { UserAvatar } from "@/components/common/user-avatar";
import type { OrganizationDetailMember } from "@/features/organizations/organization-detail/queries/get-organization-detail";

interface OrganizationNameCellProps {
  member: OrganizationDetailMember;
}

const OrganizationNameCell = ({ member }: OrganizationNameCellProps) => {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <UserAvatar
        className="size-[1.625rem]"
        size="sm"
        name={member.user.name}
        image={member.user.image}
      />
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-foreground">{member.user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{member.user.email}</p>
      </div>
    </div>
  );
};

export { OrganizationNameCell };
