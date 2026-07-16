import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { hasOrganizationPermissions } from "@/lib/auth/access/has-permission";
import { prisma } from "@/lib/db/prisma";

type MapAccess =
  | {
      canReadAllCaptures: false;
      canViewMap: false;
      organizationId: null;
      reason: "FORBIDDEN" | "ORGANIZATION_REQUIRED" | "UNAUTHENTICATED";
      userId: null;
    }
  | {
      canReadAllCaptures: boolean;
      canViewMap: true;
      organizationId: string;
      reason: null;
      userId: string;
    };

const getMapAccess = async (): Promise<MapAccess> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      canReadAllCaptures: false,
      canViewMap: false,
      organizationId: null,
      reason: "UNAUTHENTICATED",
      userId: null,
    };
  }

  if (!session.session.activeOrganizationId) {
    return {
      canReadAllCaptures: false,
      canViewMap: false,
      organizationId: null,
      reason: "ORGANIZATION_REQUIRED",
      userId: null,
    };
  }

  const organizationId = session.session.activeOrganizationId;
  const [canViewMap, canReadAnyCaptures, canViewAudit, membership] =
    await Promise.all([
      hasOrganizationPermissions({ map: ["view"] }),
      hasOrganizationPermissions({ capture: ["readAny"] }),
      hasOrganizationPermissions({ audit: ["view"] }),
      prisma.member.findUnique({
        where: {
          organizationId_userId: {
            organizationId,
            userId: session.user.id,
          },
        },
        select: { id: true },
      }),
    ]);

  if (!canViewMap || (!canReadAnyCaptures && !canViewAudit && !membership)) {
    return {
      canReadAllCaptures: false,
      canViewMap: false,
      organizationId: null,
      reason: "FORBIDDEN",
      userId: null,
    };
  }

  return {
    canReadAllCaptures: canReadAnyCaptures || canViewAudit,
    canViewMap: true,
    organizationId,
    reason: null,
    userId: session.user.id,
  };
};

export { getMapAccess };
export type { MapAccess };
