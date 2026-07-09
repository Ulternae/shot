import { CaptureHistoryPanel } from "@/features/capture/history/components/capture-history-panel";
import { getCaptureHistory } from "@/features/capture/history/queries/get-capture-history";

interface CaptureHistoryPageProps {
  searchParams: Promise<{
    capture?: string;
  }>;
}

const CaptureHistoryPage = async ({ searchParams }: CaptureHistoryPageProps) => {
  const { capture } = await searchParams;
  const data = await getCaptureHistory({
    selectedPublicId: capture,
  });

  return <CaptureHistoryPanel data={data} />;
};

export default CaptureHistoryPage;
