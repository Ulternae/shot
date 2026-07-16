"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

interface CaptureHistorySearchProps {
  initialSearch: string;
  onSearch: (search: string) => void;
}

const CaptureHistorySearch = ({
  initialSearch,
  onSearch,
}: CaptureHistorySearchProps) => {
  const t = useTranslations("capture.history");
  const [search, setSearch] = useState(initialSearch);

  useEffect(() => {
    const normalizedSearch = search.trim();

    if (normalizedSearch === initialSearch) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      onSearch(normalizedSearch);
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [initialSearch, onSearch, search]);

  return (
    <div className="w-full sm:max-w-80">
      <label className="sr-only" htmlFor="capture-history-search">
        {t("search_label")}
      </label>
      <Input
        id="capture-history-search"
        type="search"
        value={search}
        placeholder={t("search_placeholder")}
        onChange={(event) => setSearch(event.target.value)}
      />
    </div>
  );
};

export { CaptureHistorySearch };
