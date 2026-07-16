import "server-only";

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { prisma } from "@/lib/db/prisma";
import type { CaptureHistoryPageData } from "@/features/capture/history/types/capture-history.types";
import { getCaptureHistoryAccess } from "./get-capture-history-access";

const DEFAULT_PAGE_SIZE = 10;

interface GetCaptureHistoryProps {
  page?: number;
  pageSize?: number;
  search?: string;
}

const getCaptureHistory = async ({ page = 1, pageSize = DEFAULT_PAGE_SIZE, search = "",}: GetCaptureHistoryProps): Promise<CaptureHistoryPageData> => {
  
  const normalizedPage = Math.max(1, Math.trunc(page));
  const normalizedPageSize = Math.max(1, Math.trunc(pageSize));
  const normalizedSearch = search.trim().slice(0, 120);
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
      pagination: {
        page: normalizedPage,
        pageSize: normalizedPageSize,
        totalItems: 0,
        totalPages: 1,
      },
      search: normalizedSearch,
    };
  }

  const ownerWhere = access.canReadAllCaptures
    ? {}
    : {
        userId: access.userId,
      };
  const searchWhere = normalizedSearch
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
        ],
      }
    : {};
  const where = {
    organizationId: access.organizationId,
    syncStatus: "synced" as const,
    ...ownerWhere,
    ...searchWhere,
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
        publicId: true,
        _count: {
          select: {
            tagAssignments: {
              where: {
                removedAt: null,
              },
            },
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
    })),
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
