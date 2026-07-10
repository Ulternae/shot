"use client";

/* eslint-disable @next/next/no-img-element */

import {
  CoreCamera,
  CoreCameraSlash,
  CoreCheck,
  CoreLocationDot,
  CoreTag,
  CoreXmark,
} from "@zcorvus/core-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  createBrowserCaptureProofHash,
  sha256Blob,
} from "@/features/capture/capture/lib/browser-capture-hash";
import { CaptureQueuePanel } from "@/features/capture/capture/components/capture-queue-panel";
import { useCaptureQueue } from "@/features/capture/capture/hooks/use-capture-queue";
import type { CaptureQueueDraft } from "@/features/capture/capture/types/capture-queue.types";

interface CapturePanelProps {
  canCreateCaptures: boolean;
  organizationId: string;
  userId: string;
}

type PermissionStatus = "blocked" | "idle" | "ready" | "requesting";

interface CapturePosition {
  accuracy: number | null;
  latitude: number;
  longitude: number;
}

interface PreparedCapture extends CaptureQueueDraft {
  previewUrl: string;
}

const captureVideoConstraints: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: "environment" },
  },
};

const captureCanvasBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Capture blob could not be created."));
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      0.92,
    );
  });

const stopStream = (stream: MediaStream | null) => {
  stream?.getTracks().forEach((track) => track.stop());
};

const formatCoordinate = (value: number) => value.toFixed(6);

const CapturePanel = ({
  canCreateCaptures,
  organizationId,
  userId,
}: CapturePanelProps) => {
  const t = useTranslations("capture");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState<PermissionStatus>("idle");
  const [locationStatus, setLocationStatus] = useState<PermissionStatus>("idle");
  const [position, setPosition] = useState<CapturePosition | null>(null);
  const [description, setDescription] = useState("");
  const [eventInput, setEventInput] = useState("");
  const [events, setEvents] = useState<string[]>([]);
  const [preparedCapture, setPreparedCapture] =
    useState<PreparedCapture | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const {
    enqueueCapture,
    error: queueError,
    isLoading: isQueueLoading,
    isOnline,
    records: queueRecords,
    removeCapture,
    retryCapture,
    summary: queueSummary,
  } = useCaptureQueue({ organizationId, userId });

  const isCameraReady = cameraStatus === "ready";
  const isLocationReady = locationStatus === "ready" && position;
  const canTakePhoto = canCreateCaptures && isCameraReady && isLocationReady;

  const permissionItems = useMemo(
    () => [
      {
        key: "camera",
        label: t("permissions.camera"),
        ready: isCameraReady,
      },
      {
        key: "location",
        label: t("permissions.location"),
        ready: Boolean(isLocationReady),
      },
    ],
    [isCameraReady, isLocationReady, t],
  );

  const requestCamera = useCallback(async () => {
    setCaptureError(null);
    setCameraStatus("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        captureVideoConstraints,
      );

      stopStream(streamRef.current);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraStatus("ready");
    } catch {
      setCameraStatus("blocked");
    }
  }, []);

  const requestLocation = useCallback(() => {
    setCaptureError(null);

    if (!navigator.geolocation) {
      setLocationStatus("blocked");
      return;
    }

    setLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({
          accuracy: result.coords.accuracy,
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        });
        setLocationStatus("ready");
      },
      () => {
        setLocationStatus("blocked");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      },
    );
  }, []);

  useEffect(() => {
    return () => {
      stopStream(streamRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (preparedCapture?.previewUrl) {
        URL.revokeObjectURL(preparedCapture.previewUrl);
      }
    };
  }, [preparedCapture?.previewUrl]);

  const addEvent = () => {
    const value = eventInput.trim();

    if (!value || events.includes(value)) {
      setEventInput("");
      return;
    }

    setEvents((currentEvents) => [...currentEvents, value]);
    setEventInput("");
  };

  const removeEvent = (value: string) => {
    setEvents((currentEvents) =>
      currentEvents.filter((event) => event !== value),
    );
  };

  const resetPreparedCapture = () => {
    setPreparedCapture(null);
    setCaptureError(null);
  };

  const handleTakePhoto = async () => {
    const video = videoRef.current;

    if (!video || !position) {
      setCaptureError(t("errors.not_ready"));
      return;
    }

    if (!video.videoWidth || !video.videoHeight) {
      setCaptureError(t("errors.camera_not_ready"));
      return;
    }

    resetPreparedCapture();

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        setCaptureError(t("errors.capture_failed"));
        return;
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const originalBlob = await captureCanvasBlob(canvas);
      const localCaptureId = crypto.randomUUID();
      const capturedAt = new Date().toISOString();
      const sha256Original = await sha256Blob(originalBlob);
      const clientProofHash = await createBrowserCaptureProofHash({
        capturedAt,
        gpsAccuracyM: position.accuracy,
        latitude: position.latitude,
        localCaptureId,
        longitude: position.longitude,
        organizationId,
        sha256Original,
        userId,
      });

      const captureDraft: CaptureQueueDraft = {
        capturedAt,
        clientProofHash,
        description: description.trim(),
        events: [...events],
        gpsAccuracyM: position.accuracy,
        latitude: position.latitude,
        localCaptureId,
        longitude: position.longitude,
        mimeType: originalBlob.type || "image/jpeg",
        organizationId,
        originalBlob,
        sha256Original,
        size: originalBlob.size,
        userId,
      };

      await enqueueCapture(captureDraft);

      setPreparedCapture({
        ...captureDraft,
        previewUrl: URL.createObjectURL(originalBlob),
      });
    } catch {
      setCaptureError(t("errors.queue_failed"));
    }
  };

  if (!canCreateCaptures) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-16">
        <Card className="p-6">
          <CardHeader className="px-0">
            <CardTitle>{t("blocked.title")}</CardTitle>
            <CardDescription>{t("blocked.description")}</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <CoreCamera className="size-3.5 text-primary" aria-hidden="true" />
          <h1 className="border-l border-border pl-2 text-xs font-semibold">
            {t("title")}
          </h1>
        </div>
        <p className="max-w-2xl text-xs/relaxed text-muted-foreground">
          {t("description")}
        </p>
      </header>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(22rem,0.75fr)]">
        <Card className="min-h-[28rem]">
          <CardHeader>
            <CardTitle>{t("camera.title")}</CardTitle>
            <CardDescription>{t("camera.description")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <div className="relative grid min-h-[24rem] place-items-center overflow-hidden rounded-lg border border-border bg-muted/20">
              <video
                ref={videoRef}
                className={cn(
                  "h-full max-h-[60vh] w-full object-contain",
                  !isCameraReady && "hidden",
                )}
                playsInline
                muted
              />

              {!isCameraReady && (
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="grid size-12 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <CoreCameraSlash className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold">
                      {t("camera.empty_title")}
                    </p>
                    <p className="max-w-sm text-xs/relaxed text-muted-foreground">
                      {t("camera.empty_description")}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={cameraStatus === "requesting"}
                onClick={requestCamera}
              >
                <CoreCamera className="size-3" aria-hidden="true" />
                {cameraStatus === "requesting"
                  ? t("camera.requesting")
                  : t("camera.request")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={locationStatus === "requesting"}
                onClick={requestLocation}
              >
                <CoreLocationDot className="size-3" aria-hidden="true" />
                {locationStatus === "requesting"
                  ? t("location.requesting")
                  : t("location.request")}
              </Button>
              <Button
                type="button"
                disabled={!canTakePhoto}
                onClick={handleTakePhoto}
              >
                {t("actions.take_photo")}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {permissionItems.map((item) => (
                <Badge
                  key={item.key}
                  variant={item.ready ? "secondary" : "outline"}
                  className={cn(item.ready && "text-success")}
                >
                  {item.ready ? (
                    <CoreCheck aria-hidden="true" />
                  ) : (
                    <CoreXmark aria-hidden="true" />
                  )}
                  {item.label}
                </Badge>
              ))}
            </div>

            {captureError && (
              <p className="text-xs/relaxed text-destructive">{captureError}</p>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("details.title")}</CardTitle>
              <CardDescription>{t("details.description")}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Textarea
                value={description}
                placeholder={t("details.description_placeholder")}
                onChange={(event) => setDescription(event.target.value)}
              />

              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <Input
                    value={eventInput}
                    placeholder={t("details.event_placeholder")}
                    onChange={(event) => setEventInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addEvent();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addEvent}>
                    <CoreTag className="size-3" aria-hidden="true" />
                    {t("actions.add_event")}
                  </Button>
                </div>

                <div className="flex min-h-6 flex-wrap gap-2">
                  {events.length > 0 ? (
                    events.map((event) => (
                      <Badge key={event} variant="outline">
                        {event}
                        <button
                          type="button"
                          className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                          onClick={() => removeEvent(event)}
                          aria-label={t("details.remove_event", { event })}
                        >
                          <CoreXmark className="size-2.5" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))
                  ) : (
                    <p className="text-xs/relaxed text-muted-foreground">
                      {t("details.no_events")}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("metadata.title")}</CardTitle>
              <CardDescription>{t("metadata.description")}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <MetadataRow
                label={t("metadata.organization")}
                value={organizationId}
              />
              <MetadataRow
                label={t("metadata.location")}
                value={
                  position
                    ? `${formatCoordinate(position.latitude)}, ${formatCoordinate(
                        position.longitude,
                      )}`
                    : t("metadata.pending")
                }
              />
              <MetadataRow
                label={t("metadata.accuracy")}
                value={
                  position?.accuracy != null
                    ? t("metadata.accuracy_value", {
                        value: Math.round(position.accuracy),
                      })
                    : t("metadata.pending")
                }
              />
            </CardContent>
          </Card>
        </div>
      </section>

      {preparedCapture && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle>{t("prepared.title")}</CardTitle>
            <CardDescription>{t("prepared.description")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <img
              src={preparedCapture.previewUrl}
              alt={t("prepared.preview_alt")}
              className="aspect-video w-full rounded-md border border-border object-cover"
            />
            <div className="grid gap-3">
              <MetadataRow
                label={t("prepared.local_capture_id")}
                value={preparedCapture.localCaptureId}
              />
              <MetadataRow
                label={t("prepared.captured_at")}
                value={preparedCapture.capturedAt}
              />
              <MetadataRow
                label={t("prepared.sha256_original")}
                value={preparedCapture.sha256Original}
              />
              <MetadataRow
                label={t("prepared.client_proof_hash")}
                value={preparedCapture.clientProofHash}
              />
              <MetadataRow
                label={t("prepared.size")}
                value={t("prepared.size_value", {
                  value: Math.round(preparedCapture.size / 1024),
                })}
              />
              <MetadataRow
                label={t("prepared.location")}
                value={`${formatCoordinate(preparedCapture.latitude)}, ${formatCoordinate(
                  preparedCapture.longitude,
                )}`}
              />
              <MetadataRow
                label={t("prepared.accuracy")}
                value={
                  preparedCapture.gpsAccuracyM != null
                    ? t("metadata.accuracy_value", {
                        value: Math.round(preparedCapture.gpsAccuracyM),
                      })
                    : t("metadata.pending")
                }
              />
              <MetadataRow
                label={t("prepared.description_label")}
                value={preparedCapture.description || t("prepared.empty_value")}
              />
              <MetadataRow
                label={t("prepared.events_label")}
                value={
                  preparedCapture.events.length > 0
                    ? preparedCapture.events.join(", ")
                    : t("prepared.empty_value")
                }
              />
            </div>
          </CardContent>
        </Card>
      )}

      <CaptureQueuePanel
        error={queueError}
        isLoading={isQueueLoading}
        isOnline={isOnline}
        records={queueRecords}
        summary={queueSummary}
        onRemove={removeCapture}
        onRetry={retryCapture}
      />
    </main>
  );
};

const MetadataRow = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0">
    <p className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </p>
    <p className="truncate text-xs/relaxed font-medium text-foreground">
      {value}
    </p>
  </div>
);

export { CapturePanel };
