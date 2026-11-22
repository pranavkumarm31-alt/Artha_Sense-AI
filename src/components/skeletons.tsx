import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ className = "", style }: SkeletonProps) {
  return (
    <div
      className={cn("bg-surface-2 animate-pulse rounded", className)}
      style={style}
      aria-hidden="true"
    />
  );
}

export function SummaryCardSkeleton() {
  return (
    <div className="rounded border border-border bg-surface-1 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-4 w-14 rounded-sm" />
      </div>

      <div className="flex items-baseline gap-1.5 my-3">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-4 w-6" />
      </div>

      <div className="pt-2 border-t border-border flex items-center justify-between">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="rounded border border-border bg-surface-1 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
        <div>
          <Skeleton className="h-4 w-40 mb-1" />
          <Skeleton className="h-3 w-60" />
        </div>
        <Skeleton className="h-7 w-20 rounded" />
      </div>
      <div className="h-64 flex items-center justify-center">
        <Skeleton className="h-full w-full rounded" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
      </div>
      <ChartSkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    </div>
  );
}
