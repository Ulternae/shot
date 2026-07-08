"use client";

import { useState } from "react";
import { CoreEllipsis } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { removeOrganizationMemberAction } from "@/features/organizations/organization-detail/actions/remove-organization-member/remove-organization-member.server";
import type { OrganizationDetailMember } from "@/features/organizations/organization-detail/queries/get-organization-detail";

interface OrganizationActionsCellProps {
  organizationId: string;
  canManageMembers: boolean;
  member: OrganizationDetailMember;
}

const OrganizationActionsCell = ({
  organizationId,
  canManageMembers,
  member,
}: OrganizationActionsCellProps) => {
  const t = useTranslations("organizations.detail");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleRemoveMember = async () => {
    if (isPending || !canManageMembers) {
      return;
    }

    setIsPending(true);

    try {
      const state = await removeOrganizationMemberAction({
        organizationId,
        userId: member.user.id,
      });

      if (state.status !== FORM_STATUS.SUCCESS) {
        toast.error(t("remove_member_error"));
        return;
      }

      toast.success(t("remove_member_success"));
      setOpen(false);
      router.refresh();
    } catch {
      toast.error(t("remove_member_error"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger className="grid justify-center" asChild>
        <Button
          className="size-full border-none p-0"
          size="icon"
          variant="ghost"
          aria-label={t("remove_member")}
          disabled={isPending || !canManageMembers}
        >
          <CoreEllipsis className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem
          className="cursor-pointer"
          disabled={isPending || !canManageMembers}
          onSelect={(event) => {
            event.preventDefault();
            void handleRemoveMember();
          }}
        >
          {isPending ? t("removing_member") : t("remove_member")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export { OrganizationActionsCell };
