import "server-only";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

const PAGE_METADATA_KEYS = [
  "authTwoFactor",
  "capture",
  "captureHistory",
  "dashboard",
  "forgotPassword",
  "login",
  "map",
  "organizationDetail",
  "organizationNew",
  "organizations",
  "resetPassword",
  "settings",
  "settingsGeneral",
  "settingsPassword",
  "settingsRecoveryCodes",
  "settingsRefreshCodes",
  "settingsSecurity",
  "settingsTwoFactor",
  "settingsTwoFactorDisable",
  "signup",
] as const;

type PageMetadataKey = (typeof PAGE_METADATA_KEYS)[number];
type MetadataValues = Record<string, number | string>;

interface GetPageMetadataOptions {
  key: PageMetadataKey;
  locale: string;
  values?: MetadataValues;
}

interface LocalizedMetadataProps {
  params: Promise<{
    locale: string;
  }>;
}

const getPageMetadata = async ({
  key,
  locale,
  values,
}: GetPageMetadataOptions): Promise<Metadata> => {
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    description: t(`pages.${key}.description`, values),
    title: t(`pages.${key}.title`, values),
  };
};

const createPageMetadata = (key: PageMetadataKey) =>
  async ({ params }: LocalizedMetadataProps): Promise<Metadata> => {
    const { locale } = await params;

    return getPageMetadata({ key, locale });
  };

export { createPageMetadata, getPageMetadata, PAGE_METADATA_KEYS };
export type {
  GetPageMetadataOptions,
  LocalizedMetadataProps,
  MetadataValues,
  PageMetadataKey,
};
