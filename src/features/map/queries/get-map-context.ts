import "server-only";

import type { MapUserOption } from "@/features/map/types/map.types";
import { prisma } from "@/lib/db/prisma";
import { getMapAccess } from "./get-map-access";

type MapContext =
  | {
      access: Awaited<ReturnType<typeof getMapAccess>>;
      users: [];
    }
  | {
      access: Extract<
        Awaited<ReturnType<typeof getMapAccess>>,
        { canViewMap: true }
      >;
      users: MapUserOption[];
    };

const getMapContext = async (): Promise<MapContext> => {
  const access = await getMapAccess();

  if (!access.canViewMap) {
    return { access, users: [] };
  }

  if (!access.canReadAllCaptures) {
    return { access, users: [] };
  }

  const members = await prisma.member.findMany({
    where: { organizationId: access.organizationId },
    orderBy: { user: { name: "asc" } },
    select: {
      user: {
        select: {
          email: true,
          id: true,
          name: true,
        },
      },
    },
  });

  return {
    access,
    users: members.map(({ user }) => user),
  };
};

export { getMapContext };
export type { MapContext };
