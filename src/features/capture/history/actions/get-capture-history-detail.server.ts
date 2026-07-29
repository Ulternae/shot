"use server";

import { prisma } from "@/lib/db/prisma";
import type {
  CaptureHistoryActionResult,
  CaptureHistoryDetail,
} from "@/features/capture/history/types/capture-history.types";
import { getCaptureHistoryAccess } from "@/features/capture/history/queries/get-capture-history-access";

const getCaptureHistoryDetail = async ({
  publicId,
}: {
  publicId: string;
}): Promise<CaptureHistoryActionResult<CaptureHistoryDetail>> => {
  const access = await getCaptureHistoryAccess();

  if (!access.canReadCaptures) {
    return {
      data: null,
      error: "UNAUTHORIZED",
    };
  }

  const capture = await prisma.photoCapture.findFirst({
    where: {
      organizationId: access.organizationId,
      publicId,
      syncStatus: "synced",
      ...(access.canReadAllCaptures ? {} : { participants: { some: { userId: access.userId } } }),
    },
    select: {
      capturedAt: true,
      clientProofHash: true,
      clientSha256Original: true,
      description: true,
      device: {
        select: {
          name: true,
          platform: true,
        },
      },
      events: {
        orderBy: {
          createdAt: "asc",
        },
        select: {
          actorUser: {
            select: {
              email: true,
              name: true,
            },
          },
          createdAt: true,
          eventHash: true,
          eventType: true,
          id: true,
          prevEventHash: true,
        },
      },
      fileSize: true,
      formattedLocation: true,
      gpsAccuracyM: true,
      latitude: true,
      longitude: true,
      mimeType: true,
      participants: {
        orderBy: { addedAt: "asc" },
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
      },
      publicId: true,
      sealedAt: true,
      serverProofHash: true,
      serverSha256Original: true,
      syncedAt: true,
      tagAssignments: {
        where: {
          removedAt: null,
        },
        select: {
          tag: {
            select: {
              name: true,
              slug: true,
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
  });

  if (!capture) {
    return {
      data: null,
      error: "NOT_FOUND",
    };
  }

  const { participants, tagAssignments, ...detail } = capture;

  return {
    data: {
      ...detail,
      participants: participants.map((participant) => participant.user),
      tags: tagAssignments.map((assignment) => assignment.tag),
    },
    error: null,
  };
};

export { getCaptureHistoryDetail };
