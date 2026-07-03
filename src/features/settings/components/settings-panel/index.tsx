import { Button } from "@/components/ui/button";
import {
  Card,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { CoreAngleRight, CoreLock, CoreWater } from "@zcorvus/core-react";
import { getTranslations } from "next-intl/server";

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

          <h3 className="text-sm text-muted-foreground">
            {t("eyebrow")}
          </h3>
          <h1 className="border-l-2 border-input pl-2 text-sm font-medium leading-tight">
            {t("title")}
          </h1>

        </div>
        <p className="max-w-2xl text-sm text-muted-foreground leading-tight">
          {t("description")}
        </p>
      </section>

      <section className="flex flex-wrap gap-8">
        {settingAreas.map((area) => (
          <Card
            key={area.key}
            className="px-4 py-6 w-full lg:max-w-[450px] relative"
          >
            <div className="flex items-center gap-1 justify-end absolute top-0 right-0 border-b border-l rounded-bl-lg px-3 py-2">
              {area.icon}
              <span className="text-xs text-muted-foreground">
                {t(`cards.${area.key}.badge`)}
              </span>
            </div>


            <h1 className="text-base">
              {t(`cards.${area.key}.title`)}
            </h1>
            <p className="text-sm text-muted-foreground leading-tight">
              {t(`cards.${area.key}.description`)}
            </p>

            <div className="grid">
              {area.highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-center gap-2 border-b first:border-t border-x first:rounded-t-md last:rounded-b-md border-border/70 bg-background px-4 py-2"
                >
                  <span className="size-2 rounded-full bg-primary/70" />
                  <p className="text-sm text-foreground/90 leading-tight">
                    {t(`cards.${area.key}.highlights.${highlight}`)}
                  </p>
                </div>
              ))}
            </div>

            <Button
              asChild
              className="w-full sm:w-fit self-end"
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
