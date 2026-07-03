"use client";

import { CoreGlobe } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/hooks/use-locale";
import { authClient } from "@/lib/auth/client";

const SocialProviders = () => {

  const t = useTranslations("auth.oauth");
  const { currentLocale } = useLocale();

  const signInWithGoogle = () => {
    void authClient.signIn.social({
      provider: "google",
      callbackURL: `/${currentLocale}`,
      errorCallbackURL: `/${currentLocale}/login`,
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={signInWithGoogle}
      className="w-full [&_svg]:size-[18px]"
    >
      <CoreGlobe aria-hidden="true" />
      <span>{t("google")}</span>
    </Button>
  );
};

export { SocialProviders };
