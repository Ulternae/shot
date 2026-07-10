import { createStore } from "zustand/vanilla";
import { immer } from "zustand/middleware/immer";
import { createCaptureSlice } from "./capture/capture.slice";
import type {
  CaptureRuntime,
  CaptureStore,
  CreateCaptureStoreInput,
} from "./capture/capture.types";

const createCaptureStore = ({ enqueueCapture, organizationId, userId }: CreateCaptureStoreInput) => {
  
  const runtime: CaptureRuntime = {
    isDisposed: false,
    previewUrl: null,
    stream: null,
    videoElement: null,
  };

  const input: CreateCaptureStoreInput = {
    enqueueCapture,
    organizationId,
    userId,
  };

  return createStore<CaptureStore>()(
    immer((set, get, store) => ({
      ...createCaptureSlice(input, runtime)(set, get, store),
    })),
  );
};

export { createCaptureStore };
