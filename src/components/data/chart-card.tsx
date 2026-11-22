"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Eye, Table } from "lucide-react";
import { type ReactNode, useState } from "react";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  period?: string;
  sourceFooter?: string;
  controls?: ReactNode;
  legend?: ReactNode;
  children: ReactNode;
  tableView?: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  period,
  sourceFooter,
  controls,
  legend,
  children,
  tableView,
  className,
}: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface-1 p-5 shadow-sm transition-all flex flex-col justify-between",
        className
      )}
    >
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-fg tracking-tight">{title}</h3>
            {period && (
              <span className="text-2xs font-mono text-fg-subtle px-1.5 py-0.5 rounded bg-surface-2 border border-border tabular-nums">
                {period}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-fg-muted mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {controls}
          {tableView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTable(!showTable)}
              className="gap-1.5 text-xs h-7"
              aria-label={showTable ? "View chart" : "View as table"}
            >
              {showTable ? <Eye className="h-3.5 w-3.5" /> : <Table className="h-3.5 w-3.5" />}
              <span>{showTable ? "Chart" : "Table"}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Legend if present */}
      {legend && !showTable && <div className="mb-3">{legend}</div>}

      {/* Content Body: Chart or Accessible Table View */}
      <div className="w-full min-h-[280px] flex-1 flex flex-col justify-center">
        {showTable && tableView ? tableView : children}
      </div>

      {/* Card Footer Attribution */}
      {sourceFooter && (
        <div className="mt-3 pt-2.5 border-t border-border flex items-center justify-between text-2xs text-fg-subtle">
          <span>Source: {sourceFooter}</span>
          <span className="font-mono">Official Indian Fiscal Calendar</span>
        </div>
      )}
    </div>
  );
}
