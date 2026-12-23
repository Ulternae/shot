import {
  openCamera,
  openOtherCamera,
  CaptureMediaError,
  captureVideoFrame,
  stopMediaStream,
} from "../../lib/capture-media";
import { createCaptureDraft } from "../../lib/create-capture-draft";
import type { PreparedCapture } from "../../types/capture.types";
import type { CaptureActionContext, CaptureActions } from "./capture.types";

const captureActions = ({ get, input, runtime, set }: CaptureActionContext): CaptureActions => ({
  addEvent: (eventValue) => {
    const value = (eventValue ?? get().eventInput).trim();

    set((state) => {
      if (eventValue === undefined) {
        state.eventInput = "";
      }

      if (value && !state.events.includes(value)) {
        state.events.push(value);
      }
    });
  },

  bindVideoElement: (element) => {
    if (element) runtime.isDisposed = false;
    runtime.videoElement = element;

    if (element && runtime.stream) {
      element.srcObject = runtime.stream;
    }
  },

  dispose: () => {
    runtime.isDisposed = true;
    stopMediaStream(runtime.stream);
    runtime.stream = null;
    runtime.videoElement = null;

    if (runtime.previewUrl) {
      URL.revokeObjectURL(runtime.previewUrl);
      runtime.previewUrl = null;
    }
  },

  prepareCapture: async () => {
    const state = get();
    const position = state.position;

    if (state.isPreparing) {
      return false;
    }

    if (state.cameraStatus !== "ready" || state.locationStatus !== "ready" || !position) {
      set((draft) => {
        draft.preparationError = "not_ready";
      });
      return false;
    }

    set((draft) => {
      draft.isPreparing = true;
      draft.preparationError = null;
    });

    try {
      const originalBlob = await captureVideoFrame(runtime.videoElement);
      const captureDraft = await createCaptureDraft({
        description: state.description,
        events: state.events,
        organizationId: input.organizationId,
        originalBlob,
        participantUserIds: state.participantUserIds,
        position,
        userId: input.userId,
      });

      await input.enqueueCapture(captureDraft);

      if (runtime.isDisposed) {
        return false;
      }

      if (runtime.previewUrl) {
        URL.revokeObjectURL(runtime.previewUrl);
      }

      const { originalBlob: previewBlob, ...captureMetadata } = captureDraft;
      runtime.previewUrl = URL.createObjectURL(previewBlob);

      const preparedCapture: PreparedCapture = {
        ...captureMetadata,
        previewUrl: runtime.previewUrl,
      };

      set((draft) => {
        draft.description = "";
        draft.eventInput = "";
        draft.events = [];
        draft.isReviewingCapture = true;
        draft.participantUserIds = [input.userId];
        draft.preparedCapture = preparedCapture;
        draft.preparationError = null;
      });

      return true;
    } catch (cause) {
      if (!runtime.isDisposed) {
        set((draft) => {
          draft.preparationError = cause instanceof CaptureMediaError ? cause.code : "queue_failed";
        });
      }

      return false;
    } finally {
      if (!runtime.isDisposed) {
        set((draft) => {
          draft.isPreparing = false;
        });
      }
    }
  },

  removeEvent: (value) => {
    set((state) => {
      state.events = state.events.filter((event) => event !== value);
    });
  },

  requestCamera: async () => {
    const { cameraStatus, isPreparing, isReviewingCapture } = get();
    if (runtime.isDisposed || cameraStatus === "requesting" || isPreparing || isReviewingCapture) {
      return false;
    }

    const previous = runtime.stream?.getVideoTracks()[0]?.getSettings();
    set((state) => {
      state.cameraStatus = "requesting";
      state.preparationError = null;
    });

    // Mobile browsers may require releasing the active lens before opening another.
    stopMediaStream(runtime.stream);
    runtime.stream = null;
    if (runtime.videoElement) runtime.videoElement.srcObject = null;

    const play = async (stream: MediaStream) => {
      if (runtime.isDisposed || !runtime.videoElement) {
        stopMediaStream(stream);
        throw new Error("Camera preview unavailable");
      }
      runtime.stream = stream;
      runtime.videoElement.srcObject = stream;
      await runtime.videoElement.play();
    };

    let restored = false;
    try {
      try {
        await play(previous
          ? await openOtherCamera(previous)
          : await openCamera({ facingMode: { ideal: "user" } }));
      } catch (error) {
        if (!previous || runtime.isDisposed) throw error;
        stopMediaStream(runtime.stream);
        runtime.stream = null;
        restored = true;
        await play(await openCamera(previous.deviceId
          ? { deviceId: { ideal: previous.deviceId } }
          : { facingMode: { ideal: previous.facingMode ?? "user" } }));
      }

      if (runtime.isDisposed) return false;
      set((state) => {
        state.cameraStatus = "ready";
      });
      return !restored;
    } catch {
      stopMediaStream(runtime.stream);
      runtime.stream = null;
      if (!runtime.isDisposed) {
        set((state) => {
          state.cameraStatus = "blocked";
        });
      }
      return false;
    }
  },

  requestLocation: () => {
    if (runtime.isDisposed) {
      return;
    }

    if (!navigator.geolocation) {
      set((state) => {
        state.locationStatus = "blocked";
        state.position = null;
      });
      return;
    }

    set((state) => {
      state.locationStatus = "requesting";
      state.position = null;
      state.preparationError = null;
    });

    navigator.geolocation.getCurrentPosition(
      (result) => {
        if (runtime.isDisposed) {
          return;
        }

        set((state) => {
          state.locationStatus = "ready";
          state.position = {
            accuracy: result.coords.accuracy,
            latitude: result.coords.latitude,
            longitude: result.coords.longitude,
          };
        });
      },
      () => {
        if (!runtime.isDisposed) {
          set((state) => {
            state.locationStatus = "blocked";
            state.position = null;
          });
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      },
    );
  },

  setDescription: (description) => {
    set((state) => {
      state.description = description;
    });
  },

  setEventInput: (eventInput) => {
    set((state) => {
      state.eventInput = eventInput;
    });
  },

  startNewCapture: () => {
    if (runtime.previewUrl) {
      URL.revokeObjectURL(runtime.previewUrl);
      runtime.previewUrl = null;
    }

    set((state) => {
      state.isReviewingCapture = false;
      state.preparedCapture = null;
      state.preparationError = null;
    });
  },

  toggleParticipant: (userId) => {
    if (userId === input.userId) {
      return;
    }

    set((state) => {
      state.participantUserIds = state.participantUserIds.includes(userId)
        ? state.participantUserIds.filter((id) => id !== userId)
        : [...state.participantUserIds, userId];
    });
  },
});

export { captureActions };
