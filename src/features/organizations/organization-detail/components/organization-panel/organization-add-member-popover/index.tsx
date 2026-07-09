"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { UserAvatar } from "@/components/common/user-avatar";
import { useRouter } from "@/i18n/navigation";
import { FORM_STATUS } from "@/lib/forms/form-status";
import { addOrganizationMemberAction } from "@/features/organizations/organization-detail/actions/add-organization-member/add-organization-member.server";
import type { OrganizationDetailUser } from "@/features/organizations/organization-detail/queries/get-organization-detail";
import { CoreUserPlus } from "@zcorvus/core-react";

interface OrganizationAddMemberPopoverProps {
  organizationId: string;
  availableUsers: OrganizationDetailUser[];
}

const OrganizationAddMemberPopover = ({
  organizationId,
  availableUsers,
}: OrganizationAddMemberPopoverProps) => {
  const t = useTranslations("organizations.detail");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const handleAddMember = async (userId: string) => {
    if (pendingUserId) {
      return;
    }

    setPendingUserId(userId);

    try {
      const state = await addOrganizationMemberAction({
        organizationId,
        userId,
      });

      if (state.status !== FORM_STATUS.SUCCESS) {
        toast.error(t("add_member_error"));
        return;
      }

      toast.success(t("add_member_success"));
      setOpen(false);
      router.refresh();
    } catch {
      toast.error(t("add_member_error"));
    } finally {
      setPendingUserId(null);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button size="sm">
          <CoreUserPlus aria-hidden="true" />
          {t("add_member")}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="flex w-[min(22.5rem,calc(100vw-2rem))] flex-col gap-4"
      >
        <div className="grid gap-1">
          <h3 className="text-xs font-semibold text-foreground">
            {t("available_users_title")}
          </h3>
          <p className="text-xs/relaxed text-muted-foreground leading-tight">
            {t("available_users_description")}
          </p>
        </div>

        {availableUsers.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-4 text-muted-foreground">
            <p className="text-xs/relaxed leading-tight">
              {t("available_users_empty")}
            </p>
          </div>
        ) : (
          <div className="grid max-h-80 gap-2 overflow-y-auto">
            {availableUsers.map((user) => {
              const isPending = pendingUserId === user.id;

              return (
                <button
                  key={user.id}
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-2 rounded-md border border-transparent bg-transparent p-1 text-left text-foreground transition-colors hover:border-border hover:bg-accent disabled:cursor-default"
                  disabled={!!pendingUserId}
                  onClick={() => {
                    void handleAddMember(user.id);
                  }}
                >
                  <UserAvatar size="sm" name={user.name} image={user.image} />
                  <span className="grid min-w-0">
                    <span className="truncate leading-tight text-xs font-semibold text-foreground">
                      {user.name}
                    </span>
                    <small className="truncate leading-tight text-xs text-muted-foreground">
                      {user.email}
                    </small>
                  </span>
                  <span className="ml-auto whitespace-nowrap text-xs font-semibold text-muted-foreground [&_svg]:size-4">
                    {isPending ? (
                      t("adding_member")
                    ) : (
                      <CoreUserPlus aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export { OrganizationAddMemberPopover };
