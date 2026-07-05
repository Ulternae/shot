import { CoreAngleRight, CoreLock, CoreWater } from "@zcorvus/core-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

type SettingArea = {
  key: "general" | "security";
  href: "/settings/general" | "/settings/security";
  icon: React.ReactNode;
  highlights: string[];
};

const settingAreas: SettingArea[] = [
  {
    key: "general",
    href: "/settings/general",
    icon: <CoreWater className="size-3 text-muted-foreground" />,
    highlights: ["profile", "preferences", "notifications"],
  },
  {
    key: "security",
    href: "/settings/security",
    icon: <CoreLock className="size-3 text-muted-foreground" />,
    highlights: ["password", "verification", "sessions"],
  },
];

const SettingsPanel = async () => {
  const t = await getTranslations("settings.panel");

  return (
    <main className="flex w-full flex-col gap-8 lg:gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h3 className="text-xs text-muted-foreground">
            {t("eyebrow")}
          </h3>
          <h1 className="border-l-2 border-input pl-2 text-xs font-semibold leading-tight">
            {t("title")}
          </h1>
        </div>
        <p className="max-w-2xl text-xs/relaxed text-muted-foreground">
          {t("description")}
        </p>
      </section>

      <section className="flex flex-wrap gap-8">
        {settingAreas.map((area) => (
          <Card
            key={area.key}
            className="relative w-full px-4 py-6 lg:max-w-[450px]"
          >
            <div className="absolute right-0 top-0 flex items-center justify-end gap-1 rounded-bl-lg border-b border-l px-3 py-2">
              {area.icon}
              <span className="text-[0.625rem] text-muted-foreground">
                {t(`cards.${area.key}.badge`)}
              </span>
            </div>

            <h1 className="text-sm font-semibold">
              {t(`cards.${area.key}.title`)}
            </h1>
            <p className="text-xs/relaxed text-muted-foreground">
              {t(`cards.${area.key}.description`)}
            </p>

            <div className="grid">
              {area.highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-center gap-2 border-x border-b border-border/70 bg-background px-4 py-2 first:rounded-t-md first:border-t last:rounded-b-md"
                >
                  <span className="size-1.5 rounded-full bg-primary/70" />
                  <p className="text-xs/relaxed text-foreground/90">
                    {t(`cards.${area.key}.highlights.${highlight}`)}
                  </p>
                </div>
              ))}
            </div>

            <Button
              asChild
              className="w-full self-end sm:w-fit"
            >
              <Link href={area.href}>
                {t(`cards.${area.key}.cta`)}
                <CoreAngleRight className="size-2.5" />
              </Link>
            </Button>
          </Card>
        ))}
      </section>
    </main>
  );
};

export { SettingsPanel };
