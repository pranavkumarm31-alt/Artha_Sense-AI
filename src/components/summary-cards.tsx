"use client";

import { SourceBadge } from "@/components/data/source-badge";
import { SimpleTooltip } from "@/components/ui/tooltip";
import { INDICATOR_POLARITY, getPolarityStatus } from "@/lib/chart-theme";
import type { SummaryStats } from "@/lib/types";
import { cn, formatIndianNumber } from "@/lib/utils";
import { ArrowDown, ArrowUp, BarChart3, Factory, Minus, Package, TrendingUp } from "lucide-react";

interface SummaryCardsProps {
  stats: SummaryStats;
}

interface StatCardProps {
  title: string;
  value: number | null;
  unit: string;
  period: string;
  indicatorKey: string;
  icon: typeof BarChart3;
  description: string;
  trendLabel: string;
  delta?: number | null;
  precision?: number;
}

function StatCard({
  title,
  value,
  unit,
  period,
  indicatorKey,
  icon: Icon,
  description,
  trendLabel,
  delta,
  precision = 2,
}: StatCardProps) {
  const isAvailable = value !== null && Number.isFinite(value);
  const polarityStatus = getPolarityStatus(indicatorKey, value, delta ?? null);
  const meta = INDICATOR_POLARITY[indicatorKey];

  return (
    <div className="flex flex-col justify-between p-4 rounded border border-border bg-surface-1 shadow-sm transition-all hover:border-border-strong">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-border bg-surface-2 text-fg">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-fg tracking-tight">{title}</span>
            <span className="block text-2xs font-mono text-fg-subtle tabular-nums">{period}</span>
          </div>
        </div>
        <SourceBadge source="official" />
      </div>

      {/* Main Metric Value */}
      <div className="my-3 flex items-baseline gap-1.5">
        <span className="text-2xl font-bold tracking-tight text-fg tabular-nums">
          {isAvailable ? formatIndianNumber(value, precision) : "N/A"}
        </span>
        {isAvailable && <span className="text-xs font-mono text-fg-muted">{unit}</span>}
      </div>

      {/* Footer / Trend / Target Band */}
      <div className="flex items-center justify-between text-xs pt-2.5 border-t border-border">
        <div
          className={cn("flex items-center gap-1 font-mono text-2xs font-medium tabular-nums", {
            "text-positive": polarityStatus === "positive",
            "text-negative": polarityStatus === "negative",
            "text-warning": polarityStatus === "warning",
            "text-fg-muted": polarityStatus === "neutral",
          })}
        >
          {trendLabel.toLowerCase().includes("accelerating") ||
          trendLabel.toLowerCase().includes("increasing") ||
          trendLabel.toLowerCase().includes("up") ? (
            <ArrowUp className="h-3 w-3" />
          ) : trendLabel.toLowerCase().includes("decelerating") ||
            trendLabel.toLowerCase().includes("slowing") ||
            trendLabel.toLowerCase().includes("down") ? (
            <ArrowDown className="h-3 w-3" />
          ) : (
            <Minus className="h-3 w-3" />
          )}
          <span>{trendLabel}</span>
        </div>

        {meta?.target ? (
          <SimpleTooltip content={meta.target.source}>
            <span className="text-2xs font-mono text-fg-subtle cursor-help border-b border-dotted border-border-strong">
              RBI Band: {meta.target.lower}%–{meta.target.upper}%
            </span>
          </SimpleTooltip>
        ) : (
          <span className="text-2xs text-fg-subtle truncate max-w-[120px]">{description}</span>
        )}
      </div>
    </div>
  );
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Real GDP Growth"
        value={stats.gdpGrowth.value}
        unit="%"
        period={stats.gdpGrowth.quarter}
        indicatorKey="gdp_real_growth"
        icon={BarChart3}
        trendLabel={stats.gdpGrowth.trend}
        description="Quarterly YoY at constant 2011-12 prices"
      />
      <StatCard
        title="CPI Inflation"
        value={stats.cpiInflation.value}
        unit="%"
        period={stats.cpiInflation.month}
        indicatorKey="cpi_inflation"
        icon={TrendingUp}
        trendLabel={stats.cpiInflation.trend}
        description="Retail inflation against RBI 4% ± 2% band"
      />
      <StatCard
        title="WPI Inflation"
        value={stats.wpiInflation.value}
        unit="%"
        period={stats.wpiInflation.month}
        indicatorKey="wpi_inflation"
        icon={Package}
        trendLabel={stats.wpiInflation.trend}
        description="Wholesale price changes (All Commodities)"
      />
      <StatCard
        title="IIP Growth"
        value={stats.iipGrowth.value}
        unit="%"
        period={stats.iipGrowth.month}
        indicatorKey="iip_growth"
        icon={Factory}
        trendLabel={stats.iipGrowth.trend}
        description="Industrial production index growth rate"
      />
    </div>
  );
}
