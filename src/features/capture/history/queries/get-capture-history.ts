import "server-only";

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { getOrganizationAccess } from "@/lib/auth/access/get-organization-access";
import { createPresignedGetUrl } from "@/lib/server/storage/s3.server";

type CaptureHistoryItem = Awaited<
  ReturnType<typeof getCaptureHistory>
>["captures"][number];

type CaptureHistoryDetail = NonNullable<
  Awaited<ReturnType<typeof getCaptureHistory>>["selectedCapture"]
>;

const getCaptureImageUrl = async (s3KeyOriginal: null | string) => {
  if (!s3KeyOriginal) {
    return null;
  }

  try {
    return await createPresignedGetUrl({
      key: s3KeyOriginal,
    });
  } catch {
    return null;
  }
};

const getCaptureHistory = async ({
  selectedPublicId,
}: {
  selectedPublicId?: string;
}) => {
  const locale = await getLocale();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect({ href: "/login", locale });
  }

  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    redirect({ href: "/organizations", locale });
  }

  const access = await getOrganizationAccess();
  const currentMember = await prisma.member.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId: session.user.id,
      },
    },
    select: {
      id: true,
    },
  });
  const canReadCaptures = access.canReadAnyCaptures || Boolean(currentMember);

  if (!canReadCaptures) {
    return {
      captures: [],
      selectedCapture: null,
    };
  }

  const ownerWhere = access.canReadAnyCaptures
    ? {}
    : {
        userId: session.user.id,
      };
  const captures = await prisma.photoCapture.findMany({
    where: {
      organizationId,
      syncStatus: "synced",
      ...ownerWhere,
    },
    orderBy: {
      capturedAt: "desc",
    },
    take: 50,
    select: {
      capturedAt: true,
      description: true,
      gpsAccuracyM: true,
      id: true,
      latitude: true,
      longitude: true,
      publicId: true,
      sealedAt: true,
      serverProofHash: true,
      syncStatus: true,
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
  const selectedCapture = selectedPublicId
    ? await prisma.photoCapture.findFirst({
        where: {
          organizationId,
          publicId: selectedPublicId,
          syncStatus: "synced",
          ...ownerWhere,
        },
        select: {
          capturedAt: true,
          clientProofHash: true,
          clientSha256Original: true,
          description: true,
          events: {
            orderBy: {
              createdAt: "asc",
            },
            select: {
              createdAt: true,
              eventHash: true,
              eventType: true,
              id: true,
              prevEventHash: true,
            },
          },
          fileSize: true,
          gpsAccuracyM: true,
          latitude: true,
          longitude: true,
          mimeType: true,
          publicId: true,
          s3KeyOriginal: true,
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
      })
    : null;

  return {
    captures,
    selectedCapture: selectedCapture
      ? {
          ...selectedCapture,
          imageUrl: await getCaptureImageUrl(selectedCapture.s3KeyOriginal),
        }
      : null,
  };
};

export { getCaptureHistory };
export type { CaptureHistoryDetail, CaptureHistoryItem };
