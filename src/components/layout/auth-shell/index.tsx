import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AppPreferences } from "@/components/common/app-preferences";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/common/logo";

/* eslint-disable @next/next/no-img-element */

interface AuthShellProps {
  children: ReactNode;
}

const AuthShell = async ({ children }: AuthShellProps) => {
  const [tCommon, tAuth] = await Promise.all([
    getTranslations("common"),
    getTranslations("auth.shell"),
  ]);
  const brand = tCommon("brand");

  return (
    <main className="flex min-h-dvh flex-col overflow-hidden px-4 py-10 sm:px-8 sm:py-14 md:px-16 xl:grid xl:grid-cols-[minmax(0,5fr)_minmax(0,5fr)] xl:grid-rows-[1fr] xl:gap-4">
      <section className="flex min-h-[calc(100dvh-5rem)] min-w-0 flex-col sm:min-h-[calc(100dvh-7rem)] xl:h-full xl:min-h-0">
        <Link href="/" className="inline-flex items-center gap-1 self-start text-lg font-bold text-foreground uppercase transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label={brand}>
          <Logo />
          <span>{brand}</span>
        </Link>

        <div className="grid w-full max-w-[480px] flex-1 place-content-center self-center">{children}</div>

        <AppPreferences className="mt-6 self-end xl:hidden" />
      </section>

      <aside className="relative hidden min-h-dvh min-w-0 flex-col justify-between overflow-hidden xl:-my-14 xl:mr-[-4rem] xl:ml-16 xl:flex xl:px-16 xl:py-14" aria-label={brand}>
        <div className="absolute top-0 right-0 bottom-0 z-0 h-full border-l border-border">
          <img src="/auth/background-light.png" alt="" className="h-full w-auto object-cover opacity-60 transition-opacity motion-reduce:transition-none dark:opacity-0" />
          <img src="/auth/background-dark.png" alt="" className="absolute inset-0 h-full w-auto object-cover opacity-0 transition-opacity motion-reduce:transition-none dark:opacity-60" />
        </div>
        <section className="z-[1] self-start rounded-lg border border-border bg-[color-mix(in_srgb,var(--background)_10%,transparent)] p-4 backdrop-blur-md">
          <h1 className="text-[clamp(1.875rem,5vw,2rem)] leading-none font-bold tracking-normal text-primary uppercase">{tAuth("title")}</h1>
          <h2 className="text-[clamp(1.875rem,5vw,2rem)] leading-none font-semibold tracking-normal uppercase">{tAuth("description")}</h2>
        </section>
        <AppPreferences className="z-[1] self-end" />
      </aside>
    </main>
  );
};

export { AuthShell };
