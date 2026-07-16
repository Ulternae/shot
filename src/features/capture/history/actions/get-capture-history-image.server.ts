"use server";

import { prisma } from "@/lib/db/prisma";
import { createPresignedGetUrl } from "@/lib/server/storage/s3.server";
import type { CaptureHistoryActionResult } from "@/features/capture/history/types/capture-history.types";
import { getCaptureHistoryAccess } from "@/features/capture/history/queries/get-capture-history-access";

interface CaptureHistoryImageData {
  imageUrl: null | string;
}

const getCaptureHistoryImage = async ({
  publicId,
}: {
  publicId: string;
}): Promise<CaptureHistoryActionResult<CaptureHistoryImageData>> => {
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
      ...(access.canReadAllCaptures ? {} : { userId: access.userId }),
    },
    select: {
      s3KeyOriginal: true,
    },
  });

  if (!capture) {
    return {
      data: null,
      error: "NOT_FOUND",
    };
  }

  if (!capture.s3KeyOriginal) {
    return {
      data: {
        imageUrl: null,
      },
      error: null,
    };
  }

  try {
    return {
      data: {
        imageUrl: await createPresignedGetUrl({
          key: capture.s3KeyOriginal,
        }),
      },
      error: null,
    };
  } catch {
    return {
      data: null,
      error: "IMAGE_UNAVAILABLE",
    };
  }
};

export { getCaptureHistoryImage };
