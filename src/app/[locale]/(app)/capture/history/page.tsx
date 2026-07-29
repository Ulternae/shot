import { CaptureHistoryPanel } from "@/features/capture/history/components/capture-history-panel";
import { getCaptureHistory } from "@/features/capture/history/queries/get-capture-history";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("captureHistory");

interface CaptureHistoryPageProps {
  searchParams: Promise<{
    capture?: string;
    member?: string;
    page?: string;
    q?: string;
  }>;
}

const CaptureHistoryPage = async ({ searchParams }: CaptureHistoryPageProps) => {
  const { member, page, q } = await searchParams;
  const data = await getCaptureHistory({
    memberId: member,
    page: Number(page) || 1,
    search: q,
  });

  return <CaptureHistoryPanel data={data} />;
};

export default CaptureHistoryPage;
