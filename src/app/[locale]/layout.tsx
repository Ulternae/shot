import type { Metadata } from "next";
import { Kameron } from "next/font/google";
import "mapbox-gl/dist/mapbox-gl.css";
import "../globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { serverEnv } from "@/config/env.server";
import { LOCALES } from "@/i18n/routing";
import { ExternalTranslationDomGuard } from "@/internal/instrumentation/external-translation-dom-guard";
import { ReactScan } from "@/internal/instrumentation/react-scan";
import { ZodLocaleSync } from "@/components/controllers/ZodLocaleSync";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/store/theme/theme.provider";
import { ThemeClassSync } from "@/store/theme/theme-class.sync";
import { ThemeInitializationScript } from "@/store/theme/theme-initialization-script";
import { TooltipProvider } from "@/components/ui/tooltip";

export const generateStaticParams = () => {
  return LOCALES.map((locale) => ({ locale }));
};

const kameron = Kameron({
  variable: "--font-kameron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Pick<RootLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;

  const t = await getTranslations({
    locale,
    namespace: "metadata.brand",
  });

  const brandName = t("name");
  const description = t("description");

  return {
    metadataBase: new URL(serverEnv.HOST),

    applicationName: brandName,
    description,

    title: {
      default: brandName,
      template: `%s | ${brandName}`,
    },

    robots: {
      index: false,
      follow: false,
      nocache: true,

      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
  };
}

const RootLayout = async ({ children, params }: Readonly<RootLayoutProps>) => {
  const { locale } = await params;
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className={kameron.variable} suppressHydrationWarning>
      <body>
        <ThemeInitializationScript />
        <ReactScan />
        <ExternalTranslationDomGuard />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ZodLocaleSync locale={locale} />
          <Toaster />
          <ThemeProvider>
            <ThemeClassSync />
            <TooltipProvider>{children}</TooltipProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
};

export default RootLayout;
