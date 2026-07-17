"use client";

import { useState } from "react";
import {
  CoreArrowRightFromBracket,
  CoreArrowRightToBracket,
  CoreArrowsRotate,
  CorePenToSquare,
} from "@zcorvus/core-react";
import { useLocale } from "@/hooks/use-locale";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslations } from "next-intl";

const getInitial = (name?: string | null, email?: string | null) => {
  const value = name?.trim() || email?.trim() || "?";
  return value.charAt(0).toUpperCase();
};

const formatMemberSince = (
  value: Date | string | undefined,
  locale: string,
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(date);
};

const AppUserMenu = () => {

  const { data: session, isPending } = authClient.useSession();

  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();
  const { currentLocale } = useLocale();
  const tAccount = useTranslations("layout.user_menu");

  const user = session?.user;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await authClient.signOut();
    router.replace("/login");
  };

  if (isPending) {
    return (
      <div
        className="flex h-10 w-10 items-center gap-2 rounded-lg bg-muted/50 px-[7px] md:w-28 md:px-2"
        role="status"
        aria-label={tAccount("loading")}
      >
        <Skeleton className="size-[26px] shrink-0 rounded-full" />
        <Skeleton className="hidden h-3 min-w-0 flex-1 md:block" />
      </div>
    );
  }

  if (!user) {
    return (
      <Button variant="ghost" size="sm" asChild>
        <Link href="/login">
          <CoreArrowRightToBracket aria-hidden="true" />
          <span>{tAccount("sign_in")}</span>
        </Link>
      </Button>
    );
  }

  const initial = getInitial(user.name, user.email);
  const memberSince = formatMemberSince(user.createdAt, currentLocale);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="inline-flex h-10 min-w-0 cursor-pointer items-center gap-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" variant="ghost" aria-label={tAccount("open_menu")}>
          <Avatar size="sm" className="size-[26px]">
            <AvatarImage src={user.image ?? undefined} alt="" />
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold md:inline">{user.name}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(450px,calc(100vw-1rem))] overflow-hidden rounded-xl border-[color-mix(in_srgb,var(--border)_72%,transparent)] bg-card p-0 text-foreground shadow-lg">
        <div className="relative">
          <Button variant="secondary" size="sm" asChild className="absolute top-3 right-3 h-[34px] px-3 sm:top-4 sm:right-4 sm:h-auto sm:px-3">
            <Link href="/settings">
              <CorePenToSquare aria-hidden="true" />
              <span>{tAccount("profile")}</span>
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 items-center justify-items-center gap-2 p-4 text-center sm:grid-cols-[90px_minmax(0,1fr)] sm:justify-items-stretch sm:gap-5 sm:px-4 sm:py-7 sm:text-left">
          <Avatar className="size-[86px] sm:size-[90px] [&_[data-slot=avatar-fallback]]:bg-primary [&_[data-slot=avatar-fallback]]:text-[40px] [&_[data-slot=avatar-fallback]]:font-bold [&_[data-slot=avatar-fallback]]:text-primary-foreground sm:[&_[data-slot=avatar-fallback]]:text-[54px]">
            <AvatarImage src={user.image ?? undefined} alt="" />
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>

          <div className="flex w-full max-w-[450px] min-w-0 flex-col items-center pb-0 sm:items-stretch">
            <h2 className="mb-1 w-full overflow-hidden text-ellipsis whitespace-nowrap text-xl leading-tight font-bold sm:text-2xl">{user.name}</h2>
            <p className="w-full overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-muted-foreground sm:text-sm">{user.email}</p>
            <p className="w-full overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-muted-foreground sm:text-sm">{tAccount(`locales.${currentLocale}`)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[color-mix(in_srgb,var(--muted)_60%,transparent)] px-4 py-3 sm:gap-4 sm:p-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-[13px] sm:text-sm">
            <span className="text-muted-foreground">{tAccount("member_since")} :</span>
            <p className="font-normal">{memberSince}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            disabled={isSigningOut}
            aria-label={tAccount("logout")}
            className="text-destructive hover:text-destructive"
          >
            {isSigningOut ? (
              <CoreArrowsRotate aria-hidden="true" className="size-[18px] animate-[spin_700ms_linear_infinite] motion-reduce:animate-none" />
            ) : (
              <CoreArrowRightFromBracket aria-hidden="true" />
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export { AppUserMenu };
