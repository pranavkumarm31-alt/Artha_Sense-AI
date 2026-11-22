"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  EconomicIntelligenceOverviewResponse,
  IndicatorOverviewItem,
  MacroHealth,
  MovementClassification,
} from "@/lib/types";
import { cn, formatIndianNumber } from "@/lib/utils";
import { ArrowDown, ArrowUp, Bot, Minus } from "lucide-react";

interface OverviewTabProps {
  overview: EconomicIntelligenceOverviewResponse | null;
  onNavigateToResearch?: (question: string) => void;
}

export function OverviewTab({ overview, onNavigateToResearch }: OverviewTabProps) {
  const renderHealthBadge = (health: MacroHealth) => {
    switch (health) {
      case "resilient":
        return <Badge variant="positive">Robust Growth & Stability</Badge>;
      case "moderate":
        return <Badge variant="info">Moderate Resilience</Badge>;
      case "fragile":
        return <Badge variant="negative">Macroeconomic Stress</Badge>;
      case "uncertain":
        return <Badge variant="warning">Uncertain Signals</Badge>;
      default:
        return <Badge variant="default">Neutral State</Badge>;
    }
  };

  const renderMovementBadge = (movement: MovementClassification) => {
    switch (movement) {
      case "increasing":
        return <Badge variant="positive">Increasing</Badge>;
      case "decreasing":
        return <Badge variant="warning">Decreasing</Badge>;
      case "volatile":
        return <Badge variant="negative">Volatile Movement</Badge>;
      default:
        return <Badge variant="default">Stable Range</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Macro Health Overview Banner */}
      {overview && (
        <div className="rounded border border-border bg-surface-1 p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-2xs font-mono font-medium text-fg-subtle uppercase tracking-wider">
                  Macroeconomic Posture
                </span>
                {renderHealthBadge(overview.overall_macro_health)}
              </div>
              <p className="text-sm font-medium text-fg leading-relaxed max-w-3xl">
                {overview.health_summary}
              </p>
            </div>
            <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-border pt-3 md:pt-0 md:pl-5 shrink-0">
              <div>
                <div className="text-2xs font-mono font-semibold text-fg-muted uppercase">
                  RBI Benchmark Repo Rate
                </div>
                <div className="text-2xl font-bold text-fg tabular-nums mt-0.5">
                  {overview.rbi_policy_rate?.toFixed(2)}%
                </div>
                <div className="text-2xs font-mono text-fg-subtle">
                  Monetary Policy Committee Stance
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Indicator Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {overview?.indicators.map((item: IndicatorOverviewItem) => {
          const isPositive = (item.change ?? 0) > 0;
          const isZero = (item.change ?? 0) === 0;

          return (
            <div
              key={item.indicator_code}
              className="rounded border border-border bg-surface-1 p-4 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-fg-muted">{item.name}</span>
                  {renderMovementBadge(item.movement_classification)}
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-fg tabular-nums">
                    {item.value !== null ? formatIndianNumber(item.value, 2) : "N/A"}
                  </span>
                  <span className="text-xs font-mono text-fg-muted">{item.unit}</span>
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-xs font-mono tabular-nums">
                  <span
                    className={cn(
                      "font-semibold flex items-center gap-0.5",
                      isZero ? "text-fg-muted" : isPositive ? "text-positive" : "text-negative"
                    )}
                  >
                    {isPositive ? (
                      <ArrowUp className="h-3 w-3" />
                    ) : isZero ? (
                      <Minus className="h-3 w-3" />
                    ) : (
                      <ArrowDown className="h-3 w-3" />
                    )}
                    {item.change !== null ? Math.abs(item.change).toFixed(2) : "0.00"} pp
                  </span>
                  {item.previous_value !== null && (
                    <span className="text-2xs text-fg-subtle">
                      (prev: {item.previous_value.toFixed(2)}%)
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border text-2xs font-mono text-fg-subtle space-y-1">
                <div className="flex justify-between">
                  <span>Period:</span>
                  <span className="text-fg font-medium">{item.observation_period || "Latest"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Source:</span>
                  <span className="truncate max-w-[130px]">{item.source}</span>
                </div>
                <div className="flex justify-between">
                  <span>Data Class:</span>
                  <span className="text-positive font-semibold">Official Release</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Link to Research Assistant */}
      <div className="rounded border border-brand/30 bg-surface-1 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-brand/40 bg-brand/10 text-brand">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-fg">Need Evidence-Backed Decision Briefings?</h3>
            <p className="text-xs text-fg-muted">
              Query the integrated AI Research Assistant to synthesize economic observations,
              official bulletins, and statistical anomalies.
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onNavigateToResearch?.("What is India's current economic condition?")}
          className="shrink-0 text-xs"
        >
          Launch Research Briefing →
        </Button>
      </div>
    </div>
  );
}
