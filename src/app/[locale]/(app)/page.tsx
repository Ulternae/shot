import { getLocale } from "next-intl/server";
import { DashboardPanel } from "@/features/dashboard/components/dashboard-panel";
import { getDashboardData } from "@/features/dashboard/queries/get-dashboard-data";
import { redirect } from "@/i18n/navigation";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("dashboard");

const DashboardPage = async () => {
  const [locale, context] = await Promise.all([
    getLocale(),
    getDashboardData(),
  ]);

  if (!context.data) {
    if (context.reason === "UNAUTHENTICATED") {
      return redirect({ href: "/login", locale });
    }

    return redirect({ href: "/organizations", locale });
  }

  return <DashboardPanel data={context.data} />;
};

export default DashboardPage;
