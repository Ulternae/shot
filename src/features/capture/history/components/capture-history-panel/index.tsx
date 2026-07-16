"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import type { CaptureHistoryPageData } from "@/features/capture/history/types/capture-history.types";
import { CaptureHistoryHeader } from "../capture-history-header";
import { CaptureHistorySheet } from "../capture-history-sheet";
import { CaptureHistoryTable } from "../capture-history-table";

interface CaptureHistoryPanelProps {
  data: CaptureHistoryPageData;
}

const createHistoryUrl = (params: URLSearchParams) => {
  const query = params.toString();

  return query ? `${window.location.pathname}?${query}` : window.location.pathname;
};

const CaptureHistoryPanel = ({ data }: CaptureHistoryPanelProps) => {
  const searchParams = useSearchParams();
  const selectedPublicId = searchParams.get("capture");

  const openCapture = useCallback(
    (publicId: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("capture", publicId);
      window.history.pushState(null, "", createHistoryUrl(params));
    },
    [searchParams],
  );

  const closeCapture = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("capture");
    window.history.replaceState(null, "", createHistoryUrl(params));
  }, [searchParams]);

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-full flex-col gap-8 px-4 py-10 xl:max-w-6xl">
      <CaptureHistoryHeader />
      <CaptureHistoryTable data={data} onOpenCapture={openCapture} />
      <CaptureHistorySheet
        publicId={selectedPublicId}
        onClose={closeCapture}
      />
    </main>
  );
};

export { CaptureHistoryPanel };
