"use client";

import { CoreCamera } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const CaptureHistoryHeader = () => {
  const t = useTranslations("capture.history");

  return (
    <PageHeader
      icon={<CoreCamera aria-hidden="true" />}
      title={t("title")}
      description={t("description")}
      action={
        <Button asChild variant="outline">
          <Link href="/capture">{t("take_photo")}</Link>
        </Button>
      }
    />
  );
};

export { CaptureHistoryHeader };
