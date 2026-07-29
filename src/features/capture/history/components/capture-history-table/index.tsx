"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useTransition } from "react";
import { ServerDataTable } from "@/components/ui/server-data-table";
import type { CaptureHistoryPageData } from "@/features/capture/history/types/capture-history.types";
import { useCaptureHistoryColumns } from "./capture-history-columns";
import { CaptureHistoryMemberFilter } from "./capture-history-member-filter";
import { CaptureHistorySearch } from "./capture-history-search";

interface CaptureHistoryTableProps {
  data: CaptureHistoryPageData;
  onOpenCapture: (publicId: string) => void;
}

const CaptureHistoryTable = ({ data, onOpenCapture }: CaptureHistoryTableProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("capture.history");
  const [isPending, startTransition] = useTransition();
  const columns = useCaptureHistoryColumns({ onOpenCapture });

  const handleSearch = useCallback(
    (search: string) => {
      const params = new URLSearchParams(searchParams.toString());

      if (search) {
        params.set("q", search);
      } else {
        params.delete("q");
      }

      params.delete("page");
      startTransition(() => {
        router.replace(`?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParams.toString());

      if (page <= 1) {
        params.delete("page");
      } else {
        params.set("page", String(page));
      }

      startTransition(() => {
        router.replace(`?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams],
  );

  const handleMemberChange = useCallback(
    (memberId: null | string) => {
      const params = new URLSearchParams(searchParams.toString());

      if (memberId) {
        params.set("member", memberId);
      } else {
        params.delete("member");
      }

      params.delete("page");
      startTransition(() => {
        router.replace(`?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams],
  );

  const emptyMessage = data.search ? t("search_empty", { search: data.search }) : t("empty");

  return (
    <section className="min-w-0" aria-busy={isPending}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">{t("list_title")}</h2>
          <p className="mt-1 text-xs/relaxed text-muted-foreground">
            {t("list_description", {
              count: data.pagination.totalItems,
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <CaptureHistoryMemberFilter members={data.members} onChange={handleMemberChange} value={data.memberId} />
          <CaptureHistorySearch key={data.search} initialSearch={data.search} onSearch={handleSearch} />
        </div>
      </div>

      <div className="pt-3">
        <ServerDataTable
          columns={columns}
          data={data.captures}
          emptyMessage={emptyMessage}
          isLoading={isPending}
          pagination={data.pagination}
          onPageChange={handlePageChange}
        />
      </div>
    </section>
  );
};

export { CaptureHistoryTable };
