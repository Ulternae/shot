import { CaptureHistoryPanel } from "@/features/capture/history/components/capture-history-panel";
import { getCaptureHistory } from "@/features/capture/history/queries/get-capture-history";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("captureHistory");

interface CaptureHistoryPageProps {
  searchParams: Promise<{
    capture?: string;
    page?: string;
    q?: string;
  }>;
}

const CaptureHistoryPage = async ({ searchParams }: CaptureHistoryPageProps) => {
  const { page, q } = await searchParams;
  const data = await getCaptureHistory({
    page: Number(page) || 1,
    search: q,
  });

  return <CaptureHistoryPanel data={data} />;
};

export default CaptureHistoryPage;
