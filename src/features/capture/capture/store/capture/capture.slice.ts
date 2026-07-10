import { captureActions } from "./capture.actions";
import { initialCaptureState } from "./capture.initial";
import type {
  CaptureRuntime,
  CaptureSliceStore,
  CreateCaptureStoreInput,
} from "./capture.types";

const createCaptureSlice = ( input: CreateCaptureStoreInput,runtime: CaptureRuntime): CaptureSliceStore =>
  (set, get) => ({
    ...initialCaptureState,
    ...captureActions({ get, input, runtime, set }),
  });

export { createCaptureSlice };
