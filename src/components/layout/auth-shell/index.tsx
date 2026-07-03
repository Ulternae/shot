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
        <Link href="/" className="inline-flex items-center gap-2 self-start text-base font-semibold text-foreground uppercase tracking-wide transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label={brand}>
          <Logo className="size-7" />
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
        <section className="z-1 flex flex-col gap-2 w-full max-w-[560px] self-start rounded-xl border border-border/80 bg-background/45 p-6 shadow-[0_18px_60px_rgb(0_0_0/0.18)] backdrop-blur-md dark:bg-background/30">
          <h1 className="max-w-[12ch] text-[clamp(2rem,4vw,3.25rem)] leading-[0.95] font-bold tracking-normal text-foreground uppercase">{tAuth("title")}</h1>
          <p className="text-xs max-w-[36rem] leading-tight text-muted-foreground">{tAuth("description")}</p>
        </section>
        <AppPreferences className="z-1 self-end" />
      </aside>
    </main>
  );
};

export { AuthShell };
