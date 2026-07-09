import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import type { ActiveOrganization } from "@/store/app/organization/organization.types";

const getActiveOrganization = async (): Promise<ActiveOrganization | null> => {

  const requestHeaders = await headers();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session?.user) {
    return null;
  }
  
  const activeOrganizationId = session.session.activeOrganizationId;

  const membership = await prisma.member.findFirst({
    where: {
      userId: session.user.id,
      ...(activeOrganizationId
        ? {
            organizationId: activeOrganizationId,
          }
        : {}),
    },
    orderBy: {
      createdAt: "asc",
    },
    select: {
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  if (!activeOrganizationId && membership?.organization) {
    await auth.api.setActiveOrganization({
      headers: requestHeaders,
      body: {
        organizationId: membership.organization.id,
      },
    });
  }

  return membership?.organization ?? null;
};

export { getActiveOrganization };
