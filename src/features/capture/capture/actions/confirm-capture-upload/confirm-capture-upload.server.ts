"use server";

import { headers } from "next/headers";
import { CaptureEventType, type Prisma } from "@prisma/client";
import { getLocale } from "next-intl/server";
import { auth } from "@/lib/auth/auth";
import { hasOrganizationPermissions } from "@/lib/auth/access/has-permission";
import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
  type FormActionState,
} from "@/lib/forms/form-action-state";
import { prisma } from "@/lib/db/prisma";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import { createCaptureEventHash } from "@/features/capture/lib/capture-event-hash";
import { createCaptureProofHash } from "@/features/capture/lib/capture-hash";
import { resolveFormattedLocation } from "@/features/capture/lib/resolve-formatted-location.server";
import { stableStringify, type StableValue } from "@/features/capture/lib/stable-stringify";
import { calculateS3ObjectSha256 } from "@/lib/server/storage/s3.server";
import { resolveCaptureParticipantUserIds } from "../../lib/resolve-capture-participants.server";
import { confirmCaptureUploadSchema, type ConfirmCaptureUploadInput } from "./confirm-capture-upload.schema";

type ConfirmCaptureUploadActionData = {
  sealedAt: string;
  serverProofHash: string;
  serverSha256Original: string;
  syncedAt: string;
};

type ConfirmCaptureUploadActionState = FormActionState<ConfirmCaptureUploadInput, ConfirmCaptureUploadActionData>;

const createTagSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const createCaptureEvent = async ({
  actorUserId,
  eventData,
  eventType,
  organizationId,
  photoCaptureId,
  tx,
}: {
  actorUserId: string;
  eventData: StableValue;
  eventType: CaptureEventType;
  organizationId: string;
  photoCaptureId: string;
  tx: Prisma.TransactionClient;
}) => {
  const createdAt = new Date();
  const previousEvent = await tx.photoCaptureEvent.findFirst({
    where: {
      photoCaptureId,
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      eventHash: true,
    },
  });
  const eventDataString = stableStringify(eventData);
  const eventHash = createCaptureEventHash({
    actorUserId,
    createdAt,
    eventData: eventDataString,
    eventType,
    organizationId,
    photoCaptureId,
    prevEventHash: previousEvent?.eventHash ?? null,
  });

  return tx.photoCaptureEvent.create({
    data: {
      actorUserId,
      createdAt,
      eventData: eventDataString,
      eventHash,
      eventType,
      organizationId,
      photoCaptureId,
      prevEventHash: previousEvent?.eventHash ?? null,
    },
  });
};

const confirmCaptureUploadAction = async (
  input: ConfirmCaptureUploadInput,
): Promise<ConfirmCaptureUploadActionState> => {
  const parsed = confirmCaptureUploadSchema.safeParse(input);

  if (!parsed.success) {
    return createValidationErrorState(input, parsed.error);
  }

  const values = parsed.data;

  try {
    const requestHeaders = await headers();
    const session = await auth.api.getSession({
      headers: requestHeaders,
    });

    if (!session?.user) {
      return createFormErrorState(values, "UNAUTHORIZED");
    }

    if (session.session.activeOrganizationId !== values.organizationId) {
      return createFormErrorState(values, "ORGANIZATION_NOT_ACTIVE");
    }

    const [canSyncCaptures, canSealCaptures] = await Promise.all([
      hasOrganizationPermissions({ capture: ["sync"] }),
      hasOrganizationPermissions({ capture: ["seal"] }),
    ]);

    if (!canSyncCaptures && !canSealCaptures) {
      return createFormErrorState(values, "UNAUTHORIZED");
    }

    const capture = await prisma.photoCapture.findFirst({
      where: {
        id: values.photoCaptureId,
        localCaptureId: values.localCaptureId,
        organizationId: values.organizationId,
        userId: session.user.id,
      },
      select: {
        capturedAt: true,
        clientSha256Original: true,
        description: true,
        deviceId: true,
        gpsAccuracyM: true,
        id: true,
        latitude: true,
        localCaptureId: true,
        longitude: true,
        organizationId: true,
        s3KeyOriginal: true,
        sealedAt: true,
        serverProofHash: true,
        serverSha256Original: true,
        syncedAt: true,
        userId: true,
      },
    });

    if (!capture) {
      return createFormErrorState(values, "CAPTURE_NOT_FOUND");
    }

    if (capture.sealedAt && capture.syncedAt && capture.serverProofHash && capture.serverSha256Original) {
      return createSuccessFormState(values, {
        sealedAt: capture.sealedAt.toISOString(),
        serverProofHash: capture.serverProofHash,
        serverSha256Original: capture.serverSha256Original,
        syncedAt: capture.syncedAt.toISOString(),
      });
    }

    if (!capture.s3KeyOriginal) {
      return createFormErrorState(values, "CAPTURE_S3_KEY_MISSING");
    }

    const serverSha256Original = await calculateS3ObjectSha256({
      key: capture.s3KeyOriginal,
    });

    if (serverSha256Original !== capture.clientSha256Original) {
      await prisma.$transaction(async (tx) => {
        await tx.photoCapture.update({
          where: {
            id: capture.id,
          },
          data: {
            serverSha256Original,
            syncStatus: "failed",
          },
        });

        await createCaptureEvent({
          actorUserId: session.user.id,
          eventData: {
            clientSha256Original: capture.clientSha256Original ?? null,
            serverSha256Original,
          },
          eventType: CaptureEventType.sync_failed,
          organizationId: values.organizationId,
          photoCaptureId: capture.id,
          tx,
        });

        await tx.captureSyncAttempt.create({
          data: {
            actorUserId: session.user.id,
            errorCode: "HASH_MISMATCH",
            errorMessage: "Uploaded object hash does not match client hash.",
            localCaptureId: values.localCaptureId,
            organizationId: values.organizationId,
            photoCaptureId: capture.id,
            status: "failed",
          },
        });
      });

      return createFormErrorState(values, "HASH_MISMATCH");
    }

    const serverReceivedAt = new Date();
    const formattedLocation = await resolveFormattedLocation({
      language: await getLocale(),
      latitude: capture.latitude,
      longitude: capture.longitude,
    });
    const serverProofHash = createCaptureProofHash({
      capturedAt: capture.capturedAt,
      deviceId: capture.deviceId,
      gpsAccuracyM: capture.gpsAccuracyM,
      latitude: capture.latitude,
      localCaptureId: capture.localCaptureId,
      longitude: capture.longitude,
      organizationId: capture.organizationId,
      serverReceivedAt,
      sha256Original: serverSha256Original,
      userId: capture.userId,
    });

    const result = await prisma.$transaction(async (tx) => {
      const syncedAt = new Date();
      const sealedAt = syncedAt;
      const participantUserIds = await resolveCaptureParticipantUserIds({
        authorUserId: session.user.id,
        organizationId: values.organizationId,
        participantUserIds: values.participantUserIds,
        tx,
      });
      const updatedCapture = await tx.photoCapture.update({
        where: {
          id: capture.id,
        },
        data: {
          formattedLocation,
          sealedAt,
          serverProofHash,
          serverReceivedAt,
          serverSha256Original,
          syncedAt,
          syncStatus: "synced",
        },
        select: {
          sealedAt: true,
          serverProofHash: true,
          serverSha256Original: true,
          syncedAt: true,
        },
      });

      await createCaptureEvent({
        actorUserId: session.user.id,
        eventData: {
          s3KeyOriginal: capture.s3KeyOriginal,
        },
        eventType: CaptureEventType.original_uploaded,
        organizationId: values.organizationId,
        photoCaptureId: capture.id,
        tx,
      });

      await createCaptureEvent({
        actorUserId: session.user.id,
        eventData: {
          serverSha256Original,
        },
        eventType: CaptureEventType.hash_verified,
        organizationId: values.organizationId,
        photoCaptureId: capture.id,
        tx,
      });

      if (capture.description) {
        await createCaptureEvent({
          actorUserId: session.user.id,
          eventData: {
            description: capture.description,
          },
          eventType: CaptureEventType.description_added,
          organizationId: values.organizationId,
          photoCaptureId: capture.id,
          tx,
        });
      }

      for (const participantUserId of participantUserIds) {
        await tx.photoCaptureParticipant.upsert({
          where: {
            photoCaptureId_userId: {
              photoCaptureId: capture.id,
              userId: participantUserId,
            },
          },
          create: {
            addedByUserId: session.user.id,
            photoCaptureId: capture.id,
            userId: participantUserId,
          },
          update: {
            addedByUserId: session.user.id,
          },
        });

        await createCaptureEvent({
          actorUserId: session.user.id,
          eventData: {
            participantUserId,
          },
          eventType: CaptureEventType.participant_added,
          organizationId: values.organizationId,
          photoCaptureId: capture.id,
          tx,
        });
      }

      for (const eventName of values.events) {
        const name = eventName.trim();
        const slug = createTagSlug(name);

        if (!name || !slug) {
          continue;
        }

        const tag = await tx.photoCaptureTag.upsert({
          where: {
            organizationId_slug: {
              organizationId: values.organizationId,
              slug,
            },
          },
          create: {
            name,
            organizationId: values.organizationId,
            slug,
          },
          update: {
            name,
          },
          select: {
            id: true,
            name: true,
            slug: true,
          },
        });

        await tx.photoCaptureTagAssignment.upsert({
          where: {
            photoCaptureId_tagId: {
              photoCaptureId: capture.id,
              tagId: tag.id,
            },
          },
          create: {
            photoCaptureId: capture.id,
            tagId: tag.id,
          },
          update: {
            removedAt: null,
          },
        });

        await createCaptureEvent({
          actorUserId: session.user.id,
          eventData: {
            tagName: tag.name,
            tagSlug: tag.slug,
          },
          eventType: CaptureEventType.tag_added,
          organizationId: values.organizationId,
          photoCaptureId: capture.id,
          tx,
        });
      }

      await createCaptureEvent({
        actorUserId: session.user.id,
        eventData: {
          formattedLocation,
          serverProofHash,
          serverReceivedAt: serverReceivedAt.toISOString(),
        },
        eventType: CaptureEventType.metadata_sealed,
        organizationId: values.organizationId,
        photoCaptureId: capture.id,
        tx,
      });

      await tx.captureSyncAttempt.create({
        data: {
          actorUserId: session.user.id,
          localCaptureId: values.localCaptureId,
          metadata: stableStringify({
            serverProofHash,
          }),
          organizationId: values.organizationId,
          photoCaptureId: capture.id,
          status: "succeeded",
        },
      });

      return updatedCapture;
    });

    return createSuccessFormState(values, {
      sealedAt: result.sealedAt?.toISOString() ?? new Date().toISOString(),
      serverProofHash: result.serverProofHash ?? serverProofHash,
      serverSha256Original: result.serverSha256Original ?? serverSha256Original,
      syncedAt: result.syncedAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { confirmCaptureUploadAction };
