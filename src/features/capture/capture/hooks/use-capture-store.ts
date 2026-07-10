"use client";

import { useContext } from "react";
import { useStore } from "zustand";
import { CaptureStoreContext } from "../components/capture-provider/capture-provider.context";
import type { CaptureStore } from "../store/capture-store.types";

const useCaptureStore = <T,>(selector: (state: CaptureStore) => T): T => {
  const store = useContext(CaptureStoreContext);

  if (!store) {
    throw new Error("useCaptureStore must be used within a CaptureProvider");
  }

  return useStore(store, selector);
};

export { useCaptureStore };
