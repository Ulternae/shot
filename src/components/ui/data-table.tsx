"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  Row,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { CoreAngleLeft, CoreAngleRight } from "@zcorvus/core-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

type SearchableColumnKey<TData> = TData extends object
  ? {
      [TKey in Extract<keyof TData, string>]: NonNullable<TData[TKey]> extends
        | Date
        | ((...args: never[]) => unknown)
        | readonly unknown[]
        ? TKey
        : NonNullable<TData[TKey]> extends object
          ? TKey | `${TKey}.${SearchableColumnKey<NonNullable<TData[TKey]>>}`
          : TKey;
    }[Extract<keyof TData, string>]
  : never;

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchableColumns: SearchableColumnKey<TData>[];
  stickyEndColumnId?: string;
  isLoading?: boolean;
  pageSize?: number;
}

const getValueByPath = <TData,>(
  data: TData,
  path: SearchableColumnKey<TData>,
) => {
  return String(path)
    .split(".")
    .reduce<unknown>((value, key) => {
      if (value == null || typeof value !== "object") {
        return undefined;
      }

      return (value as Record<string, unknown>)[key];
    }, data);
};

const DataTable = <TData, TValue>({
  columns,
  data,
  searchableColumns,
  stickyEndColumnId = "actions",
  isLoading = false,
  pageSize = 10,
}: DataTableProps<TData, TValue>) => {
  const tTable = useTranslations("common.table");
  const tFields = useTranslations("common.fields");

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  const globalFilterFn = useMemo<FilterFn<TData>>(() => {
    return (row: Row<TData>, _columnId: string, filterValue: unknown) => {
      const search = String(filterValue ?? "")
        .trim()
        .toLowerCase();

      if (!search) return true;

      return searchableColumns.some((columnKey) => {
        const originalValue = getValueByPath(row.original, columnKey);

        if (originalValue == null) return false;

        const normalizedValue = String(originalValue).toLowerCase();

        return normalizedValue.includes(search);
      });
    };
  }, [searchableColumns]);

  const getStickyEndColumnClassName = (columnId: string, isHeader = false) => {
    if (columnId !== stickyEndColumnId) {
      return undefined;
    }

    return cn(
      "sticky right-0 w-px bg-[var(--sticky-column-background,var(--background))] whitespace-nowrap before:absolute before:top-0 before:bottom-0 before:-left-px before:w-px before:bg-border before:content-['']",
      isHeader ? "z-20 [--sticky-column-background:var(--background)]" : "z-10",
    );
  };

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    globalFilterFn,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      globalFilter,
      pagination,
    },
  });

  const totalPages = Math.max(table.getPageCount(), 1);
  const currentPage = Math.min(
    table.getState().pagination.pageIndex + 1,
    totalPages,
  );
  const isPreviousDisabled = !table.getCanPreviousPage();
  const isNextDisabled = !table.getCanNextPage();

  return (
    <div
      className="w-full min-w-0 max-w-full overflow-hidden transition-colors data-[loading=true]:opacity-65"
      data-loading={isLoading || undefined}
    >
      <div className="flex w-full items-center justify-end gap-2 py-4 pb-8">
        <Input
          placeholder={tTable("filter_results")}
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
          containerClassName="w-full max-w-96"
        />
      </div>

      <Table style={{ minWidth: table.getTotalSize() }}>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn(
                    "px-1.5 text-muted-foreground uppercase",
                    getStickyEndColumnClassName(header.column.id, true),
                  )}
                  style={{
                    width: header.column.getSize(),
                    minWidth: header.column.columnDef.minSize,
                    maxWidth: header.column.columnDef.maxSize,
                  }}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        tFields.has(header.column.columnDef.header as string)
                          ? tFields(header.column.columnDef.header as string)
                          : header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="[--sticky-column-background:var(--background)] hover:[--sticky-column-background:color-mix(in_srgb,var(--muted)_50%,transparent)] data-[state=selected]:[--sticky-column-background:var(--muted)]"
                data-state={row.getIsSelected() ? "selected" : undefined}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "px-1.5 py-1.5",
                      getStickyEndColumnClassName(cell.column.id),
                    )}
                    style={{
                      width: cell.column.getSize(),
                      minWidth: cell.column.columnDef.minSize,
                      maxWidth: cell.column.columnDef.maxSize,
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                {tTable("no_results")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <footer className="flex items-center justify-end gap-3 pt-4">
        <span className="text-xs text-muted-foreground">
          {tTable("page", {
            page: currentPage,
            totalPages,
          })}
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={tTable("first_page")}
          disabled={isLoading || isPreviousDisabled}
          onClick={() => table.setPageIndex(0)}
        >
          <span className="flex items-center -space-x-2" aria-hidden="true">
            <CoreAngleLeft />
            <CoreAngleLeft />
          </span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={tTable("previous_page")}
          disabled={isLoading || isPreviousDisabled}
          onClick={() => table.previousPage()}
        >
          <CoreAngleLeft />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={tTable("next_page")}
          disabled={isLoading || isNextDisabled}
          onClick={() => table.nextPage()}
        >
          <CoreAngleRight />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={tTable("last_page")}
          disabled={isLoading || isNextDisabled}
          onClick={() => table.setPageIndex(totalPages - 1)}
        >
          <span className="flex items-center -space-x-2" aria-hidden="true">
            <CoreAngleRight />
            <CoreAngleRight />
          </span>
        </Button>
      </footer>
    </div>
  );
};

export { DataTable };
