"use server";

import type { Prisma } from "@prisma/client";
import { z } from "zod";
import type {
  MapDataActionResult,
  MapDataInput,
  MapPoint,
} from "@/features/map/types/map.types";
import { getMapAccess } from "@/features/map/queries/get-map-access";
import { prisma } from "@/lib/db/prisma";
import { createPresignedGetUrl } from "@/lib/server/storage/s3.server";

const MAX_MAP_POINTS = 10_000;
const RECENT_CAPTURE_LIMIT = 6;

const mapDataInputSchema = z
  .object({
    from: z.iso.datetime(),
    to: z.iso.datetime(),
    userIds: z.array(z.string().min(1)).max(100),
  })
  .refine(({ from, to }) => new Date(from) <= new Date(to));

const getPresignedImageUrl = async (key: null | string) => {
  if (!key) return null;

  try {
    return await createPresignedGetUrl({ key });
  } catch {
    return null;
  }
};

const getMapData = async (
  input: MapDataInput,
): Promise<MapDataActionResult> => {
  const parsed = mapDataInputSchema.safeParse(input);

  if (!parsed.success) {
    return { data: null, error: "INVALID_FILTERS" };
  }

  const access = await getMapAccess();

  if (!access.canViewMap) {
    return { data: null, error: "UNAUTHORIZED" };
  }

  const { from, to, userIds } = parsed.data;
  const participantWhere: Prisma.PhotoCaptureWhereInput =
    access.canReadAllCaptures
    ? userIds.length > 0
      ? { participants: { some: { userId: { in: userIds } } } }
      : {}
    : { participants: { some: { userId: access.userId } } };
  const where: Prisma.PhotoCaptureWhereInput = {
    capturedAt: {
      gte: new Date(from),
      lte: new Date(to),
    },
    organizationId: access.organizationId,
    syncStatus: "synced",
    ...participantWhere,
  };

  const [totalCaptures, rows, activeUsers, capturesWithEvents] =
    await Promise.all([
      prisma.photoCapture.count({ where }),
      prisma.photoCapture.findMany({
        where,
        orderBy: { capturedAt: "desc" },
        take: MAX_MAP_POINTS + 1,
        select: {
          _count: {
            select: {
              tagAssignments: { where: { removedAt: null } },
            },
          },
          capturedAt: true,
          description: true,
          formattedLocation: true,
          gpsAccuracyM: true,
          latitude: true,
          longitude: true,
          publicId: true,
          s3KeyOriginal: true,
          user: {
            select: {
              email: true,
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.photoCaptureParticipant.findMany({
        distinct: ["userId"],
        select: { userId: true },
        where: { photoCapture: where },
      }),
      prisma.photoCapture.count({
        where: {
          ...where,
          tagAssignments: { some: { removedAt: null } },
        },
      }),
    ]);

  const visibleRows = rows.slice(0, MAX_MAP_POINTS);
  const points: MapPoint[] = visibleRows.map((row) => ({
    capturedAt: row.capturedAt.toISOString(),
    description: row.description,
    eventCount: row._count.tagAssignments,
    formattedLocation: row.formattedLocation,
    gpsAccuracyM: row.gpsAccuracyM,
    latitude: row.latitude,
    longitude: row.longitude,
    publicId: row.publicId,
    user: row.user,
  }));
  const recentCaptures = await Promise.all(
    visibleRows.slice(0, RECENT_CAPTURE_LIMIT).map(
      async ({ _count, s3KeyOriginal, ...row }) => ({
        ...row,
        capturedAt: row.capturedAt.toISOString(),
        eventCount: _count.tagAssignments,
        imageUrl: await getPresignedImageUrl(s3KeyOriginal),
      }),
    ),
  );

  return {
    data: {
      metrics: {
        activeUsers: activeUsers.length,
        captures: totalCaptures,
        capturesWithEvents,
      },
      points,
      recentCaptures,
      truncated: totalCaptures > MAX_MAP_POINTS,
    },
    error: null,
  };
};

export { getMapData };
