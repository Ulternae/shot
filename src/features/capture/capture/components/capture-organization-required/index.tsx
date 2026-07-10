"use client";

import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { CoreServer } from "@zcorvus/core-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const CaptureOrganizationRequired = () => {
  const t = useTranslations("capture.organization_required");

  return (
    <main className="mx-auto flex h-full w-full max-w-3xl items-center px-4 py-8 sm:px-6 sm:py-16">
      <Card className="flex w-full flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:contents">
          <span className="grid size-10 shrink-0 place-items-center rounded-md bg-warning/10 text-warning">
            <CoreServer className="size-4" aria-hidden="true" />
          </span>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-sm font-semibold">{t("title")}</h1>

            <p className="text-xs leading-tight text-muted-foreground">
              {t("description")}
            </p>
          </div>
        </div>

        <Button asChild className="w-full shrink-0 sm:w-auto">
          <Link href="/organizations">{t("action")}</Link>
        </Button>
      </Card>
    </main>
  );
};

export { CaptureOrganizationRequired };
