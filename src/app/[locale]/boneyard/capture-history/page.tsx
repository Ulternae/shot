import { notFound } from "next/navigation";
import { CaptureHistoryBoneyardCatalog } from "@/features/capture/history/boneyard/capture-history-boneyard-catalog";

const CaptureHistoryBoneyardPage = () => {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <CaptureHistoryBoneyardCatalog />;
};

export default CaptureHistoryBoneyardPage;
