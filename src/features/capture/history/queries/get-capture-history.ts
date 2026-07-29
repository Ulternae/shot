import "server-only";

import type { Prisma } from "@prisma/client";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { prisma } from "@/lib/db/prisma";
import type { CaptureHistoryPageData } from "@/features/capture/history/types/capture-history.types";
import { getCaptureHistoryAccess } from "./get-capture-history-access";

const DEFAULT_PAGE_SIZE = 10;

interface GetCaptureHistoryProps {
  memberId?: string;
  page?: number;
  pageSize?: number;
  search?: string;
}

const getCaptureHistory = async ({
  memberId = "",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  search = "",
}: GetCaptureHistoryProps): Promise<CaptureHistoryPageData> => {
  const normalizedPage = Math.max(1, Math.trunc(page));
  const normalizedPageSize = Math.max(1, Math.trunc(pageSize));
  const normalizedSearch = search.trim().slice(0, 120);
  const requestedMemberId = memberId.trim();
  const locale = await getLocale();
  const access = await getCaptureHistoryAccess();

  if (!access.canReadCaptures) {
    if (access.reason === "UNAUTHENTICATED") {
      redirect({ href: "/login", locale });
    }

    if (access.reason === "ORGANIZATION_REQUIRED") {
      redirect({ href: "/organizations", locale });
    }

    return {
      captures: [],
      memberId: null,
      members: [],
      pagination: {
        page: normalizedPage,
        pageSize: normalizedPageSize,
        totalItems: 0,
        totalPages: 1,
      },
      search: normalizedSearch,
    };
  }

  const memberships = await prisma.member.findMany({
    where: {
      organizationId: access.organizationId,
      ...(access.canReadAllCaptures ? {} : { userId: access.userId }),
    },
    orderBy: { user: { name: "asc" } },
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
  const members = memberships.map(({ user }) => user);
  const normalizedMemberId = members.some((member) => member.id === requestedMemberId) ? requestedMemberId : null;
  const searchWhere: Prisma.PhotoCaptureWhereInput = normalizedSearch
    ? {
        OR: [
          {
            description: {
              contains: normalizedSearch,
            },
          },
          {
            publicId: {
              contains: normalizedSearch,
            },
          },
          {
            formattedLocation: {
              contains: normalizedSearch,
            },
          },
        ],
      }
    : {};
  const participantAccessWhere: Prisma.PhotoCaptureWhereInput = access.canReadAllCaptures
    ? {}
    : { participants: { some: { userId: access.userId } } };
  const memberWhere: Prisma.PhotoCaptureWhereInput = normalizedMemberId
    ? { participants: { some: { userId: normalizedMemberId } } }
    : {};
  const where: Prisma.PhotoCaptureWhereInput = {
    AND: [participantAccessWhere, memberWhere, searchWhere],
    organizationId: access.organizationId,
    syncStatus: "synced" as const,
  };
  const [totalItems, captures] = await Promise.all([
    prisma.photoCapture.count({ where }),
    prisma.photoCapture.findMany({
      where,
      orderBy: {
        capturedAt: "desc",
      },
      skip: (normalizedPage - 1) * normalizedPageSize,
      take: normalizedPageSize,
      select: {
        capturedAt: true,
        description: true,
        formattedLocation: true,
        publicId: true,
        _count: {
          select: {
            tagAssignments: {
              where: {
                removedAt: null,
              },
            },
            participants: true,
          },
        },
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    }),
  ]);

  return {
    captures: captures.map(({ _count, ...capture }) => ({
      ...capture,
      eventCount: _count.tagAssignments,
      participantCount: _count.participants,
    })),
    memberId: normalizedMemberId,
    members,
    pagination: {
      page: normalizedPage,
      pageSize: normalizedPageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / normalizedPageSize)),
    },
    search: normalizedSearch,
  };
};

export { DEFAULT_PAGE_SIZE, getCaptureHistory };
