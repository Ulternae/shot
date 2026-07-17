import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { MapBlockedState } from "@/features/map/components/map-blocked-state";
import { MapPanel } from "@/features/map/components/map-panel";
import { getMapContext } from "@/features/map/queries/get-map-context";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("map");

const MapPage = async () => {
  const [locale, context] = await Promise.all([getLocale(), getMapContext()]);

  if (!context.access.canViewMap) {
    if (context.access.reason === "UNAUTHENTICATED") {
      redirect({ href: "/login", locale });
    }

    if (context.access.reason === "ORGANIZATION_REQUIRED") {
      redirect({ href: "/organizations", locale });
    }

    return <MapBlockedState />;
  }

  return (
    <MapPanel
      canFilterUsers={context.access.canReadAllCaptures}
      organizationId={context.access.organizationId}
      users={context.users}
    />
  );
};

export default MapPage;
