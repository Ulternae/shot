"use client";

import { Column } from "@tanstack/react-table";
import { CoreArrowUpArrowDown } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DatatableSortingProps<T> {
  name: string;
  column: Column<T, unknown>;
  className?: string;
}

const DatatableSorting = <T,>({
  name,
  column,
  className,
}: DatatableSortingProps<T>) => {
  const t = useTranslations("common.fields");

  return (
    <Button
      variant="ghost"
      className={cn(
        "w-fit gap-1 justify-start p-0 text-muted-foreground uppercase hover:bg-transparent dark:hover:bg-transparent hover:text-foreground has-[>svg]:px-0",
        className,
      )}
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {t.has(name) ? t(name) : name}
      <CoreArrowUpArrowDown className="size-2.5 shrink-0" />
    </Button>
  );
};

export { DatatableSorting };
