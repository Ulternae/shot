"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import type { User } from "@/lib/auth/client";
import type { CaptureMember } from "../types/capture-member.types";
import {
  useCaptureQueue,
  type CaptureQueueController,
} from "../hooks/use-capture-queue";
import { createCaptureStore } from "./capture.store";
import type {
  CaptureStore,
  CaptureStoreApi,
} from "./capture/capture.types";

const CaptureStoreContext = createContext<CaptureStoreApi | null>(null);
const CaptureQueueContext = createContext<CaptureQueueController | null>(null);
const CaptureMembersContext = createContext<CaptureMember[] | null>(null);

interface CaptureProviderProps {
  children: ReactNode;
  members: CaptureMember[];
  organizationId: string;
  user: User;
}

const CaptureProvider = ({
  children,
  members,
  organizationId,
  user,
}: CaptureProviderProps) => {
  const queue = useCaptureQueue({ organizationId, userId: user.id });
  const [store] = useState(() =>
    createCaptureStore({
      enqueueCapture: queue.enqueueCapture,
      organizationId,
      userId: user.id,
    }),
  );

  useEffect(
    () => () => {
      store.getState().dispose();
    },
    [store],
  );

  return (
    <CaptureStoreContext.Provider value={store}>
      <CaptureMembersContext.Provider value={members}>
        <CaptureQueueContext.Provider value={queue}>
          {children}
        </CaptureQueueContext.Provider>
      </CaptureMembersContext.Provider>
    </CaptureStoreContext.Provider>
  );
};

const useCaptureStore = <T,>(selector: (state: CaptureStore) => T): T => {
  const store = useContext(CaptureStoreContext);

  if (!store) {
    throw new Error("useCaptureStore must be used within a CaptureProvider");
  }

  return useStore(store, selector);
};

const useCaptureQueueContext = () => {
  const queue = useContext(CaptureQueueContext);

  if (!queue) {
    throw new Error(
      "useCaptureQueueContext must be used within a CaptureProvider",
    );
  }

  return queue;
};

const useCaptureMembers = () => {
  const members = useContext(CaptureMembersContext);

  if (!members) {
    throw new Error("useCaptureMembers must be used within a CaptureProvider");
  }

  return members;
};

export {
  CaptureProvider,
  useCaptureMembers,
  useCaptureQueueContext,
  useCaptureStore,
};
export type { CaptureProviderProps };
