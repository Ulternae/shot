"use client";

import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { useLocale } from "@/hooks/use-locale";
import { cn } from "@/lib/utils/cn";
import { useTranslations } from "next-intl";
import { CoreLanguage, CoreMoon, CoreSun } from "@zcorvus/core-react";
import { useTheme } from "@/store/theme/theme.provider";

interface AppPreferencesProps {
  className?: string;
}

const AppPreferences = ({ className }: AppPreferencesProps) => {
  const pathname = usePathname();
  const { toggleTheme } = useTheme();
  const { nextLocale } = useLocale();
  const t = useTranslations("common.accessibility");

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        variant="secondary"
        size="icon"
        onClick={toggleTheme}
        aria-label={t("toggle_theme")}
      >
        <CoreSun
          aria-hidden="true"
          className="hidden size-6 transition-transform motion-reduce:transition-none dark:block"
        />
        <CoreMoon
          aria-hidden="true"
          className="size-6 transition-transform motion-reduce:transition-none dark:hidden"
        />
      </Button>
      <Button variant="secondary" size="icon" asChild>
        <Link
          href={pathname}
          locale={nextLocale}
          aria-label={t("change_language")}
        >
          <CoreLanguage aria-hidden="true" className="size-6 transition-transform motion-reduce:transition-none" />
        </Link>
      </Button>
    </div>
  );
};

export { AppPreferences };
