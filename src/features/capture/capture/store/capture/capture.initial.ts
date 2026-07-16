import type { CaptureState } from "./capture.types";

const initialCaptureState: CaptureState = {
  cameraStatus: "idle",
  description: "",
  eventInput: "",
  events: [],
  isPreparing: false,
  isReviewingCapture: false,
  locationStatus: "idle",
  position: null,
  preparationError: null,
  preparedCapture: null,
};

export { initialCaptureState };
