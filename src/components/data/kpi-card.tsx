import { SimpleTooltip } from "@/components/ui/tooltip";
import { INDICATOR_POLARITY, getPolarityStatus } from "@/lib/chart-theme";
import { cn, formatIndianNumber, formatPercent } from "@/lib/utils";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { SourceBadge, type SourceType } from "./source-badge";

interface KpiCardProps {
  title: string;
  value: number | null | undefined;
  unit?: string;
  period?: string | null;
  previousValue?: number | null;
  indicatorKey: string;
  source?: SourceType | string;
  sourceStatus?: string;
  className?: string;
}

export function KpiCard({
  title,
  value,
  unit = "%",
  period,
  previousValue,
  indicatorKey,
  source = "official",
  sourceStatus,
  className,
}: KpiCardProps) {
  const hasValue = value !== null && value !== undefined && Number.isFinite(value);
  const delta =
    hasValue &&
    previousValue !== null &&
    previousValue !== undefined &&
    Number.isFinite(previousValue)
      ? value - previousValue
      : null;

  const polarityStatus = getPolarityStatus(indicatorKey, value ?? null, delta);
  const meta = INDICATOR_POLARITY[indicatorKey];

  return (
    <div
      className={cn(
        "flex flex-col justify-between p-4 rounded-lg border border-border bg-surface-1 shadow-sm transition-all hover:border-border-strong",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-medium text-fg-muted">{title}</span>
          {period && (
            <span className="block text-2xs font-mono text-fg-subtle tabular-nums mt-0.5">
              {period}
            </span>
          )}
        </div>
        <SourceBadge source={source} />
      </div>

      {/* Main KPI Value */}
      <div className="my-3 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tracking-tight text-fg tabular-nums">
          {hasValue ? formatIndianNumber(value, 2) : "—"}
        </span>
        {hasValue && unit && <span className="text-xs font-mono text-fg-muted">{unit}</span>}
      </div>

      {/* Trend & Target Band Info */}
      <div className="flex items-center justify-between text-xs pt-2 border-t border-border">
        {delta !== null ? (
          <div
            className={cn("flex items-center gap-1 font-mono tabular-nums text-xs font-medium", {
              "text-positive": polarityStatus === "positive",
              "text-negative": polarityStatus === "negative",
              "text-warning": polarityStatus === "warning",
              "text-fg-muted": polarityStatus === "neutral",
            })}
          >
            {delta > 0 ? (
              <ArrowUp className="h-3.5 w-3.5" />
            ) : delta < 0 ? (
              <ArrowDown className="h-3.5 w-3.5" />
            ) : (
              <Minus className="h-3.5 w-3.5" />
            )}
            <span>{formatPercent(Math.abs(delta))} vs prev</span>
          </div>
        ) : (
          <span className="text-2xs text-fg-subtle">No previous delta</span>
        )}

        {meta?.target && (
          <SimpleTooltip content={meta.target.source}>
            <span className="text-2xs font-mono text-fg-subtle cursor-help border-b border-dotted border-border-strong">
              Band: {meta.target.lower}%–{meta.target.upper}%
            </span>
          </SimpleTooltip>
        )}
      </div>
    </div>
  );
}
