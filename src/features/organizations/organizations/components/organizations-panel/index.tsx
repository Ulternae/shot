"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import type { UserOrganization } from "../../queries/get-user-organizations";
import { OrganizationActionsMenu } from "../organization-actions-menu";
import { useAppStore } from "@/store/app/app.provider";

interface OrganizationsPanelProps {
  organizations: UserOrganization[];
}

const OrganizationsPanel = ({ organizations }: OrganizationsPanelProps) => {
  const t = useTranslations("organizations.list");
  const tRole = useTranslations("organizations.detail.roles");

  const activeOrganization = useAppStore((state) => state.activeOrganization);
  const activeOrganizationId = activeOrganization?.id;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-16 max-sm:py-10">
      <header className="flex items-start justify-between gap-4 max-sm:flex-col">
        <div className="flex max-w-2xl flex-col gap-1">
          <h2 className="text-base font-semibold text-foreground">
            {t("title")}
          </h2>
          <p className="text-xs/relaxed text-muted-foreground">
            {t("description")}
          </p>
        </div>
        <Button asChild className="max-sm:w-full">
          <Link href="/organizations/new">{t("new_action")}</Link>
        </Button>
      </header>

      <section className="flex flex-wrap gap-3" aria-label={t("title")}>
        {organizations.map((organization) => {
          const isActive = organization.id === activeOrganizationId;

          return (
            <article
              className={cn(
                "relative grid min-w-[min(100%,26.25rem)] flex-1 basis-[26.25rem] gap-4 rounded-lg border border-border bg-card/80 p-5 transition-colors sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center",
                isActive && "bg-primary/10 ring-1 ring-primary/30",
              )}
              key={organization.id}
              aria-current={isActive ? "true" : undefined}
            >
              <OrganizationActionsMenu
                organization={organization}
                isActive={isActive}
                triggerClassName="absolute top-0 right-0 size-6 rounded-none rounded-tr-lg rounded-bl-xl border-2 border-t-0 border-r-0 p-0"
              />
              <div className="flex min-w-0 flex-col gap-0.5">
                <h2
                  className={cn(
                    "truncate text-sm font-semibold text-foreground",
                    isActive && "text-primary",
                  )}
                >
                  {organization.name}
                </h2>
                <p className="truncate text-xs text-muted-foreground">
                  {organization.slug}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{tRole(organization.role)}</Badge>
                <Badge variant="secondary">
                  {t("members_count", {
                    count: organization.membersCount,
                  })}
                </Badge>
                {isActive && <Badge variant="secondary">{t("active")}</Badge>}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};

export { OrganizationsPanel };
