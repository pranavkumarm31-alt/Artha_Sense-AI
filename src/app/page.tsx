"use client";

import { CPIChart, GDPChart, IIPChart, WPIChart } from "@/components/charts";
import { EmptyState, ErrorState } from "@/components/data/empty-state";
import { StatusPill } from "@/components/data/status-pill";
import { useIndicatorData } from "@/components/providers/indicator-data-provider";
import { DashboardSkeleton } from "@/components/skeletons";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Database,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function DashboardOverviewPage() {
  const { data, loading, status, lastSuccessfulFetch, datasetWarnings, loadData } =
    useIndicatorData();

  const [dateRange, setDateRange] = useState<"1Y" | "3Y" | "All">("3Y");

  if (loading && !data.summary) {
    return <DashboardSkeleton />;
  }

  // Deterministic Economic Pulse calculations
  const cpiVal = data.summary?.cpiInflation.value ?? null;
  const cpiInsideBand = cpiVal !== null ? cpiVal >= 2.0 && cpiVal <= 6.0 : null;
  const gdpVal = data.summary?.gdpGrowth.value ?? null;
  const iipVal = data.summary?.iipGrowth.value ?? null;
  const wpiVal = data.summary?.wpiInflation.value ?? null;

  return (
    <div className="space-y-8">
      {/* Dataset Warning Notice if any endpoint failed */}
      {datasetWarnings.length > 0 && (
        <div className="rounded border border-warning/30 bg-surface-1 p-3.5 text-xs text-warning space-y-1 shadow-sm">
          <p className="font-semibold flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" />
            <span>Official dataset synchronization notice</span>
          </p>
          <ul className="list-disc list-inside space-y-0.5 text-2xs text-fg-muted">
            {datasetWarnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. KPI Cards Row */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">
          Macroeconomic Key Performance Indicators
        </h2>
        {data.summary ? (
          <SummaryCards stats={data.summary} />
        ) : (
          <EmptyState
            title="Summary metrics unavailable"
            description="Official macroeconomic observations are updating. Click refresh to query MoSPI datasets."
            actionLabel="Refresh Data"
            onAction={() => void loadData(true)}
          />
        )}
      </section>

      {/* 2. Deterministic Economic Pulse Block */}
      <section
        aria-labelledby="pulse-heading"
        className="rounded border border-border bg-surface-1 p-5 shadow-sm space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-brand/10 border border-brand/30 text-brand">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h2 id="pulse-heading" className="text-sm font-bold text-fg">
                Macroeconomic Pulse & Policy Stance
              </h2>
              <p className="text-2xs text-fg-muted">
                Synthesized deterministically from official National Accounts and price statistics
              </p>
            </div>
          </div>
          <span className="text-2xs font-mono text-fg-subtle">RBI Statutory Context</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {/* Pulse Item 1: Retail Inflation vs Band */}
          <Link
            href="/indicators/cpi"
            className="p-3.5 rounded bg-surface-2/60 border border-border hover:border-brand/40 transition-colors block group"
          >
            <div className="flex items-center justify-between text-2xs font-mono text-fg-subtle mb-1">
              <span>CPI Inflation</span>
              <ArrowRight className="h-3 w-3 group-hover:text-brand transition-colors" />
            </div>
            <p className="text-xs font-medium text-fg">
              {cpiVal !== null ? (
                <>
                  Retail inflation at{" "}
                  <strong className="text-brand tabular-nums">{cpiVal.toFixed(2)}%</strong>{" "}
                  {cpiInsideBand ? (
                    <span className="text-positive font-semibold">
                      resides safely within the RBI 4% ± 2% target band.
                    </span>
                  ) : (
                    <span className="text-negative font-semibold">
                      breaches the RBI statutory target band limits.
                    </span>
                  )}
                </>
              ) : (
                "Awaiting latest monthly CPI release from MoSPI."
              )}
            </p>
          </Link>

          {/* Pulse Item 2: Real GDP Momentum */}
          <Link
            href="/indicators/gdp"
            className="p-3.5 rounded bg-surface-2/60 border border-border hover:border-brand/40 transition-colors block group"
          >
            <div className="flex items-center justify-between text-2xs font-mono text-fg-subtle mb-1">
              <span>GDP Growth</span>
              <ArrowRight className="h-3 w-3 group-hover:text-brand transition-colors" />
            </div>
            <p className="text-xs font-medium text-fg">
              {gdpVal !== null ? (
                <>
                  Real GDP growth expanded at{" "}
                  <strong className="text-brand tabular-nums">{gdpVal.toFixed(2)}%</strong> YoY,
                  supported by resilient services and capital expenditure.
                </>
              ) : (
                "Awaiting quarterly National Accounts release."
              )}
            </p>
          </Link>

          {/* Pulse Item 3: Industrial Production Cadence */}
          <Link
            href="/indicators/iip"
            className="p-3.5 rounded bg-surface-2/60 border border-border hover:border-brand/40 transition-colors block group"
          >
            <div className="flex items-center justify-between text-2xs font-mono text-fg-subtle mb-1">
              <span>Industrial Output</span>
              <ArrowRight className="h-3 w-3 group-hover:text-brand transition-colors" />
            </div>
            <p className="text-xs font-medium text-fg">
              {iipVal !== null ? (
                <>
                  IIP factory output recorded{" "}
                  <strong className="text-brand tabular-nums">{iipVal.toFixed(2)}%</strong> annual
                  variation across manufacturing, mining, and electricity.
                </>
              ) : (
                "Awaiting monthly IIP release."
              )}
            </p>
          </Link>
        </div>
      </section>

      {/* 3. Trend Grid: Multi-Indicator Macroeconomic Charts */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-fg">Consolidated Macroeconomic Observations</h2>
            <p className="text-2xs text-fg-muted mt-0.5">
              Historical series from official MoSPI releases across national accounts and industrial
              indices
            </p>
          </div>

          {/* Date Range Selector */}
          <div className="flex items-center gap-1 bg-surface-2 border border-border rounded p-0.5 text-2xs font-mono">
            {(["1Y", "3Y", "All"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                className={cn(
                  "px-2 py-0.5 rounded transition-colors",
                  dateRange === r
                    ? "bg-surface-1 text-brand font-bold shadow-xs"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Real GDP Chart */}
        {data.gdp && data.gdp.length > 0 && (
          <div className="space-y-2">
            <GDPChart data={data.gdp} />
          </div>
        )}

        {/* CPI and WPI Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.cpi && data.cpi.length > 0 && <CPIChart data={data.cpi} />}
          {data.wpi && data.wpi.length > 0 && <WPIChart data={data.wpi} />}
        </div>

        {/* IIP Industrial Production */}
        {data.iip && data.iip.length > 0 && <IIPChart data={data.iip} />}
      </section>

      {/* 4. Data Freshness & Provenance Panel */}
      <section className="rounded border border-border bg-surface-1 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-brand" />
            <h3 className="text-xs font-semibold text-fg">Official Data Provenance & Freshness</h3>
          </div>
          <StatusPill status={status} lastSuccessfulFetch={lastSuccessfulFetch} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded bg-surface-2 border border-border space-y-1">
            <span className="text-2xs text-fg-subtle uppercase">National Accounts (GDP)</span>
            <div className="font-semibold text-fg">Quarterly Series</div>
            <div className="text-2xs text-fg-muted">Base Year: 2011-12</div>
          </div>
          <div className="p-3 rounded bg-surface-2 border border-border space-y-1">
            <span className="text-2xs text-fg-subtle uppercase">Retail Prices (CPI)</span>
            <div className="font-semibold text-fg">Monthly General Index</div>
            <div className="text-2xs text-fg-muted">Base Year: 2024=100</div>
          </div>
          <div className="p-3 rounded bg-surface-2 border border-border space-y-1">
            <span className="text-2xs text-fg-subtle uppercase">Wholesale Prices (WPI)</span>
            <div className="font-semibold text-fg">Monthly Commodities</div>
            <div className="text-2xs text-fg-muted">Major Groups Series</div>
          </div>
          <div className="p-3 rounded bg-surface-2 border border-border space-y-1">
            <span className="text-2xs text-fg-subtle uppercase">Industrial Production (IIP)</span>
            <div className="font-semibold text-fg">Monthly Indices</div>
            <div className="text-2xs text-fg-muted">Base Year: 2011-12</div>
          </div>
        </div>

        <p className="text-2xs font-mono text-fg-subtle text-center pt-2">
          Observation timestamps indicate data ingestion from MoSPI, not official statistical
          release dates.
        </p>
      </section>
    </div>
  );
}
