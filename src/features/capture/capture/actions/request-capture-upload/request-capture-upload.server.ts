"use server";

import { headers } from "next/headers";
import { CaptureEventType, type Prisma } from "@prisma/client";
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
import { sha256Hex } from "@/features/capture/lib/capture-hash";
import { stableStringify, type StableValue } from "@/features/capture/lib/stable-stringify";
import { buildCaptureS3Keys } from "@/lib/server/storage/capture-s3-keys";
import { createPresignedPutUrl } from "@/lib/server/storage/s3.server";
import { resolveCaptureParticipantUserIds } from "../../lib/resolve-capture-participants.server";
import { requestCaptureUploadSchema, type RequestCaptureUploadInput } from "./request-capture-upload.schema";

type RequestCaptureUploadActionData = {
  headers: Record<string, string>;
  photoCaptureId: string;
  publicId: string;
  s3KeyOriginal: string;
  uploadUrl: string;
};

type RequestCaptureUploadActionState = FormActionState<RequestCaptureUploadInput, RequestCaptureUploadActionData>;

const createCapturePublicId = ({
  localCaptureId,
  organizationId,
  userId,
}: {
  localCaptureId: string;
  organizationId: string;
  userId: string;
}) => `cap_${sha256Hex(`${organizationId}:${userId}:${localCaptureId}`).slice(0, 32)}`;

const createDeviceFingerprintHash = ({
  organizationId,
  userAgent,
  userId,
}: {
  organizationId: string;
  userAgent: string;
  userId: string;
}) => sha256Hex(`${organizationId}:${userId}:${userAgent}`);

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

const requestCaptureUploadAction = async (
  input: RequestCaptureUploadInput,
): Promise<RequestCaptureUploadActionState> => {
  const parsed = requestCaptureUploadSchema.safeParse(input);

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

    const [canCreateCaptures, canSyncCaptures] = await Promise.all([
      hasOrganizationPermissions({ capture: ["create"] }),
      hasOrganizationPermissions({ capture: ["sync"] }),
    ]);

    if (!canCreateCaptures && !canSyncCaptures) {
      return createFormErrorState(values, "UNAUTHORIZED");
    }

    const userAgent = requestHeaders.get("user-agent") ?? "unknown";
    const keys = buildCaptureS3Keys({
      localCaptureId: values.localCaptureId,
      organizationId: values.organizationId,
    });
    const publicId = createCapturePublicId({
      localCaptureId: values.localCaptureId,
      organizationId: values.organizationId,
      userId: session.user.id,
    });
    const deviceFingerprintHash = createDeviceFingerprintHash({
      organizationId: values.organizationId,
      userAgent,
      userId: session.user.id,
    });
    const uploadHeaders = {
      "Content-Type": values.mimeType,
    };

    const result = await prisma.$transaction(async (tx) => {
      const participantUserIds = await resolveCaptureParticipantUserIds({
        authorUserId: session.user.id,
        organizationId: values.organizationId,
        participantUserIds: values.participantUserIds,
        tx,
      });
      const device = await tx.device.upsert({
        where: {
          organizationId_userId_fingerprintHash: {
            fingerprintHash: deviceFingerprintHash,
            organizationId: values.organizationId,
            userId: session.user.id,
          },
        },
        create: {
          fingerprintHash: deviceFingerprintHash,
          lastSeenAt: new Date(),
          organizationId: values.organizationId,
          userAgent,
          userId: session.user.id,
        },
        update: {
          lastSeenAt: new Date(),
          userAgent,
        },
        select: {
          id: true,
        },
      });
      const metadata = stableStringify({
        clientEvents: values.events,
        participantUserIds,
        upload: {
          requestedBy: "requestCaptureUploadAction",
        },
      });
      const existingCapture = await tx.photoCapture.findUnique({
        where: {
          organizationId_userId_localCaptureId: {
            localCaptureId: values.localCaptureId,
            organizationId: values.organizationId,
            userId: session.user.id,
          },
        },
        select: {
          id: true,
          publicId: true,
          sealedAt: true,
        },
      });
      const photoCapture = existingCapture
        ? await tx.photoCapture.update({
            where: {
              id: existingCapture.id,
            },
            data: existingCapture.sealedAt
              ? {
                  s3KeyOriginal: keys.original,
                }
              : {
                  clientProofHash: values.clientProofHash,
                  clientSha256Original: values.sha256Original,
                  createdOfflineAt: new Date(values.createdOfflineAt),
                  description: values.description?.trim() || null,
                  deviceId: device.id,
                  fileSize: values.fileSize,
                  gpsAccuracyM: values.gpsAccuracyM,
                  latitude: values.latitude,
                  longitude: values.longitude,
                  metadata,
                  mimeType: values.mimeType,
                  s3KeyOriginal: keys.original,
                  syncStatus: "pending_upload",
                },
            select: {
              id: true,
              publicId: true,
            },
          })
        : await tx.photoCapture.create({
            data: {
              capturedAt: new Date(values.capturedAt),
              clientProofHash: values.clientProofHash,
              clientSha256Original: values.sha256Original,
              createdOfflineAt: new Date(values.createdOfflineAt),
              description: values.description?.trim() || null,
              deviceId: device.id,
              fileSize: values.fileSize,
              gpsAccuracyM: values.gpsAccuracyM,
              latitude: values.latitude,
              localCaptureId: values.localCaptureId,
              longitude: values.longitude,
              metadata,
              mimeType: values.mimeType,
              organizationId: values.organizationId,
              publicId,
              s3KeyOriginal: keys.original,
              syncStatus: "pending_upload",
              userId: session.user.id,
            },
            select: {
              id: true,
              publicId: true,
            },
          });

      if (!existingCapture) {
        await createCaptureEvent({
          actorUserId: session.user.id,
          eventData: {
            localCaptureId: values.localCaptureId,
          },
          eventType: CaptureEventType.created_local,
          organizationId: values.organizationId,
          photoCaptureId: photoCapture.id,
          tx,
        });
      }

      await createCaptureEvent({
        actorUserId: session.user.id,
        eventData: {
          s3KeyOriginal: keys.original,
        },
        eventType: CaptureEventType.presigned_url_issued,
        organizationId: values.organizationId,
        photoCaptureId: photoCapture.id,
        tx,
      });

      await tx.captureSyncAttempt.create({
        data: {
          actorUserId: session.user.id,
          localCaptureId: values.localCaptureId,
          metadata: stableStringify({
            s3KeyOriginal: keys.original,
          }),
          organizationId: values.organizationId,
          photoCaptureId: photoCapture.id,
          status: "pending",
        },
      });

      return photoCapture;
    });
    const uploadUrl = await createPresignedPutUrl({
      contentType: values.mimeType,
      key: keys.original,
    });

    return createSuccessFormState(values, {
      headers: uploadHeaders,
      photoCaptureId: result.id,
      publicId: result.publicId,
      s3KeyOriginal: keys.original,
      uploadUrl,
    });
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { requestCaptureUploadAction };
