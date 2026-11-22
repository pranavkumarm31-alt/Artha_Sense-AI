"use client";

import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";

export interface Column<T> {
  key: string;
  header: string;
  accessor: (item: T) => string | number | null | undefined;
  render?: (item: T) => ReactNode;
  align?: "left" | "right" | "center";
  sortable?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T, index: number) => string;
  maxHeight?: string;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  maxHeight = "400px",
  className,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === "desc") {
        setSortDirection("asc");
      } else {
        setSortKey(null);
      }
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  };

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return data;

    return [...data].sort((a, b) => {
      const aVal = col.accessor(a);
      const bVal = col.accessor(b);

      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      return sortDirection === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
  }, [data, sortKey, sortDirection, columns]);

  return (
    <div
      className={cn("w-full overflow-auto rounded border border-border bg-surface-1", className)}
      style={{ maxHeight }}
    >
      <table className="w-full text-left text-xs border-collapse">
        <thead className="sticky top-0 z-10 bg-surface-2 border-b border-border text-fg-muted font-medium select-none">
          <tr>
            {columns.map((col) => {
              const isSorted = sortKey === col.key;
              const alignClass =
                col.align === "right"
                  ? "text-right"
                  : col.align === "center"
                    ? "text-center"
                    : "text-left";

              return (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "px-3.5 py-2.5 tracking-wider font-mono uppercase text-2xs",
                    alignClass
                  )}
                >
                  {col.sortable !== false ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={cn(
                        "inline-flex items-center gap-1 hover:text-fg focus:outline-none transition-colors",
                        isSorted && "text-brand font-semibold"
                      )}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100" />
                      )}
                    </button>
                  ) : (
                    <span>{col.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-fg-muted">
                No observations found.
              </td>
            </tr>
          ) : (
            sortedData.map((item, idx) => (
              <tr key={keyExtractor(item, idx)} className="hover:bg-surface-2/60 transition-colors">
                {columns.map((col) => {
                  const alignClass =
                    col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                        ? "text-center"
                        : "text-left";
                  const value = col.render ? col.render(item) : col.accessor(item);
                  return (
                    <td
                      key={col.key}
                      className={cn(
                        "px-3.5 py-2 text-fg tabular-nums",
                        alignClass,
                        col.align === "right" && "font-mono"
                      )}
                    >
                      {value ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
