import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { hasOrganizationPermissions } from "@/lib/auth/access/has-permission";
import { prisma } from "@/lib/db/prisma";

type CaptureHistoryAccess =
  | {
      canReadCaptures: false;
      organizationId: null;
      userId: null;
      canReadAllCaptures: false;
      reason: "FORBIDDEN" | "ORGANIZATION_REQUIRED" | "UNAUTHENTICATED";
    }
  | {
      canReadCaptures: true;
      organizationId: string;
      userId: string;
      canReadAllCaptures: boolean;
      reason: null;
    };

const getCaptureHistoryAccess = async (): Promise<CaptureHistoryAccess> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      canReadAllCaptures: false,
      canReadCaptures: false,
      organizationId: null,
      reason: "UNAUTHENTICATED",
      userId: null,
    };
  }

  if (!session.session.activeOrganizationId) {
    return {
      canReadAllCaptures: false,
      canReadCaptures: false,
      organizationId: null,
      reason: "ORGANIZATION_REQUIRED",
      userId: null,
    };
  }

  const organizationId = session.session.activeOrganizationId;
  const [canReadAnyCaptures, canViewAudit, currentMember] = await Promise.all([
    hasOrganizationPermissions({ capture: ["readAny"] }),
    hasOrganizationPermissions({ audit: ["view"] }),
    prisma.member.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: session.user.id,
        },
      },
      select: {
        id: true,
      },
    }),
  ]);

  const canReadAllCaptures = canReadAnyCaptures || canViewAudit;

  if (!canReadAllCaptures && !currentMember) {
    return {
      canReadAllCaptures: false,
      canReadCaptures: false,
      organizationId: null,
      reason: "FORBIDDEN",
      userId: null,
    };
  }

  return {
    canReadAllCaptures,
    canReadCaptures: true,
    organizationId,
    reason: null,
    userId: session.user.id,
  };
};

export { getCaptureHistoryAccess };
export type { CaptureHistoryAccess };
