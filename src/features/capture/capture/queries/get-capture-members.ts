import "server-only";

import { prisma } from "@/lib/db/prisma";
import type { CaptureMember } from "../types/capture-member.types";

const getCaptureMembers = async ({ organizationId }: { organizationId: string }): Promise<CaptureMember[]> => {
  const memberships = await prisma.member.findMany({
    where: {
      organizationId,
    },
    orderBy: {
      user: {
        name: "asc",
      },
    },
    select: {
      user: {
        select: {
          email: true,
          id: true,
          image: true,
          name: true,
        },
      },
    },
  });

  return memberships.map(({ user }) => user);
};

export { getCaptureMembers };
