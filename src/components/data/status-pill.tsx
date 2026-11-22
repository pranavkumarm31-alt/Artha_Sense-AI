"use client";

import { SimpleTooltip } from "@/components/ui/tooltip";
import type { DatasetStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StatusPillProps {
  status: DatasetStatus;
  lastSuccessfulFetch: string | null;
  className?: string;
}

export function StatusPill({ status, lastSuccessfulFetch, className }: StatusPillProps) {
  const formattedTime = lastSuccessfulFetch
    ? new Date(lastSuccessfulFetch).toLocaleString("en-IN", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const tooltipText = (
    <div className="space-y-1 text-xs">
      <p className="font-semibold">Dataset Status: {status}</p>
      {formattedTime ? (
        <p className="text-fg-muted">
          Last fetch: <span className="tabular-nums text-fg">{formattedTime}</span>
        </p>
      ) : (
        <p className="text-fg-muted">No successful fetch recorded.</p>
      )}
      <p className="text-2xs text-fg-subtle border-t border-border pt-1">
        Fetch time reflects when data was retrieved from MoSPI, not the official publication date.
      </p>
    </div>
  );

  return (
    <SimpleTooltip content={tooltipText}>
      <div
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-xs font-mono font-medium select-none cursor-help tabular-nums",
          {
            "bg-positive/10 text-positive border-positive/30": status === "LIVE",
            "bg-warning/10 text-warning border-warning/30": status === "STALE",
            "bg-info/10 text-info border-info/30": status === "UPDATING",
            "bg-negative/10 text-negative border-negative/30": status === "OFFLINE",
          },
          className
        )}
      >
        <span
          className={cn("h-1.5 w-1.5 rounded-full animate-pulse", {
            "bg-positive": status === "LIVE",
            "bg-warning": status === "STALE",
            "bg-info": status === "UPDATING",
            "bg-negative": status === "OFFLINE",
          })}
        />
        <span>{status}</span>
        {formattedTime && (
          <span className="text-fg-subtle hidden sm:inline">({formattedTime})</span>
        )}
      </div>
    </SimpleTooltip>
  );
}
