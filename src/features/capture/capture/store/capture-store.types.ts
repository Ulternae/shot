import type { StoreApi } from "zustand";
import type { CaptureQueueDraft } from "../types/capture-queue.types";
import type {
  CapturePermissionStatus,
  CapturePosition,
  CapturePreparationError,
  PreparedCapture,
} from "../types/capture.types";

interface CaptureStoreState {
  cameraStatus: CapturePermissionStatus;
  description: string;
  eventInput: string;
  events: string[];
  isPreparing: boolean;
  locationStatus: CapturePermissionStatus;
  position: CapturePosition | null;
  preparationError: CapturePreparationError | null;
  preparedCapture: PreparedCapture | null;
}

interface CaptureStoreActions {
  addEvent: () => void;
  bindVideoElement: (element: HTMLVideoElement | null) => void;
  dispose: () => void;
  prepareCapture: () => Promise<boolean>;
  removeEvent: (value: string) => void;
  requestCamera: () => Promise<void>;
  requestLocation: () => void;
  setDescription: (value: string) => void;
  setEventInput: (value: string) => void;
}

type CaptureStore = CaptureStoreActions & CaptureStoreState;

interface CreateCaptureStoreInput {
  enqueueCapture: (draft: CaptureQueueDraft) => Promise<unknown>;
  organizationId: string;
  userId: string;
}

type CaptureStoreApi = StoreApi<CaptureStore>;

export type {
  CaptureStore,
  CaptureStoreActions,
  CaptureStoreApi,
  CaptureStoreState,
  CreateCaptureStoreInput,
};
