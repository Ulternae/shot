import type { StateCreator, StoreApi } from "zustand";
import type { CaptureQueueDraft } from "../../types/capture-queue.types";
import type {
  CapturePermissionStatus,
  CapturePosition,
  CapturePreparationError,
  PreparedCapture,
} from "../../types/capture.types";

interface CaptureState {
  cameraStatus: CapturePermissionStatus;
  description: string;
  eventInput: string;
  events: string[];
  isPreparing: boolean;
  isReviewingCapture: boolean;
  locationStatus: CapturePermissionStatus;
  participantUserIds: string[];
  position: CapturePosition | null;
  preparationError: CapturePreparationError | null;
  preparedCapture: PreparedCapture | null;
}

interface CaptureActions {
  addEvent: (value?: string) => void;
  bindVideoElement: (element: HTMLVideoElement | null) => void;
  dispose: () => void;
  prepareCapture: () => Promise<boolean>;
  removeEvent: (value: string) => void;
  requestCamera: () => Promise<boolean>;
  requestLocation: () => void;
  setDescription: (value: string) => void;
  setEventInput: (value: string) => void;
  startNewCapture: () => void;
  toggleParticipant: (userId: string) => void;
}

type CaptureSlice = CaptureActions & CaptureState;
type CaptureStore = CaptureSlice;

interface CaptureRuntime {
  isDisposed: boolean;
  previewUrl: string | null;
  stream: MediaStream | null;
  videoElement: HTMLVideoElement | null;
}

interface CreateCaptureStoreInput {
  enqueueCapture: (draft: CaptureQueueDraft) => Promise<unknown>;
  organizationId: string;
  userId: string;
}

type CaptureSliceStore = StateCreator<
  CaptureStore,
  [["zustand/immer", never]],
  [],
  CaptureSlice
>;

interface CaptureActionContext {
  get: Parameters<CaptureSliceStore>[1];
  input: CreateCaptureStoreInput;
  runtime: CaptureRuntime;
  set: Parameters<CaptureSliceStore>[0];
}

type CaptureStoreApi = StoreApi<CaptureStore>;

export type {
  CaptureActionContext,
  CaptureActions,
  CaptureRuntime,
  CaptureSlice,
  CaptureSliceStore,
  CaptureState,
  CaptureStore,
  CaptureStoreApi,
  CreateCaptureStoreInput,
};
