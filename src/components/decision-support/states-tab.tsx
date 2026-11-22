"use client";

import { ChartCard } from "@/components/data/chart-card";
import { IndiaStateMap } from "@/components/data/india-state-map";
import { Button } from "@/components/ui/button";
import { useChartTheme } from "@/components/ui/chart-tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { StateComparisonResult, StateForecastResponse, StateSummary } from "@/lib/types";
import { cn, formatIndianNumber } from "@/lib/utils";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface StatesTabProps {
  availableStates: StateSummary[];
  selectedStateCode: string;
  onSelectStateCode: (code: string) => void;
  selectedStateIndicator: string;
  onSelectStateIndicator: (ind: string) => void;
  selectedStateHorizon: number;
  onSelectStateHorizon: (h: number) => void;
  selectedStateModel: string;
  onSelectStateModel: (m: string) => void;
  stateForecast: StateForecastResponse | null;
  loadingStateForecast: boolean;
  stateForecastError: string | null;
  onRefreshStateForecast: () => void;
  stateViewMode: "forecast" | "compare";
  onSetStateViewMode: (mode: "forecast" | "compare") => void;
  stateComparison: StateComparisonResult | null;
  loadingStateComp: boolean;
  comparisonIndicator: string;
  onSelectComparisonIndicator: (ind: string) => void;
}

export function StatesTab({
  availableStates,
  selectedStateCode,
  onSelectStateCode,
  selectedStateIndicator,
  onSelectStateIndicator,
  selectedStateHorizon,
  onSelectStateHorizon,
  selectedStateModel,
  onSelectStateModel,
  stateForecast,
  loadingStateForecast,
  stateForecastError,
  onRefreshStateForecast,
  stateViewMode,
  onSetStateViewMode,
  stateComparison,
  loadingStateComp,
  comparisonIndicator,
  onSelectComparisonIndicator,
}: StatesTabProps) {
  const { grid, axis, tick, tooltipStyle } = useChartTheme();

  // Combine historical and projected data for state forecast chart
  const forecastSeries = [
    ...(stateForecast?.historical_series ?? []).map((h) => ({
      period: h.financial_year,
      Actual: h.actual_value,
      Forecast: null as number | null,
      LowerBound: null as number | null,
      UpperBound: null as number | null,
    })),
    ...(stateForecast?.forecast_series ?? []).map((f) => ({
      period: f.financial_year,
      Actual: null as number | null,
      Forecast: f.forecast_value,
      LowerBound: f.lower_bound,
      UpperBound: f.upper_bound,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Strict Data Integrity & Provenance Protocol */}
      <div className="rounded border border-border bg-surface-1 p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-fg">
              State-Level Econometric Intelligence & Prediction Engine
            </h2>
          </div>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-2xs font-mono font-bold bg-positive/10 text-positive border border-positive/30">
            OFFICIAL GSDP SYNCHRONIZED
          </span>
        </div>
        <p className="text-xs text-fg-muted leading-relaxed">
          State-level GSDP series are officially synchronized from MoSPI National Accounts, Reserve
          Bank of India (RBI Handbook of Statistics on Indian States), and State Directorates of
          Economics and Statistics (DES). Projections are generated via outlier-robust econometric
          models with bounded confidence intervals without substituting national GDP.
        </p>
        <div className="pt-2 text-2xs font-mono text-fg-subtle flex items-center justify-between flex-wrap gap-2 border-t border-border">
          <span>
            Sources: MoSPI GSDP Tables, RBI State Finances, DES Maharashtra, Tamil Nadu, UP,
            Karnataka, Gujarat.
          </span>
          <span>
            Base Year: <strong className="text-fg">2011-12</strong>
          </span>
        </div>
      </div>

      {/* View Mode Toggle: Forecast vs Multi-State Comparison */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex gap-2">
          <Button
            variant={stateViewMode === "forecast" ? "primary" : "secondary"}
            size="sm"
            onClick={() => onSetStateViewMode("forecast")}
            className="text-xs"
          >
            State Econometric Forecast
          </Button>
          <Button
            variant={stateViewMode === "compare" ? "primary" : "secondary"}
            size="sm"
            onClick={() => onSetStateViewMode("compare")}
            className="text-xs"
          >
            Multi-State Comparison Matrix
          </Button>
        </div>

        <div className="text-2xs font-mono text-fg-subtle">
          {availableStates.length > 0
            ? `${availableStates.length} Key State Economies Ingested`
            : "Loading States..."}
        </div>
      </div>

      {/* Interactive Map & State Selection Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Survey of India SVG Map */}
        <div className="lg:col-span-5 rounded border border-border bg-surface-1 p-4 shadow-sm flex flex-col justify-between">
          <div className="mb-2">
            <h3 className="text-xs font-semibold text-fg">
              Geographic Coverage (Survey of India Depiction)
            </h3>
            <p className="text-2xs text-fg-muted mt-0.5">
              Click a monitored state (GJ, KA, MH, TN, UP) to load econometric forecasts.
            </p>
          </div>

          <IndiaStateMap
            states={availableStates}
            selectedStateCode={selectedStateCode}
            onSelectState={(code) => {
              onSelectStateCode(code);
            }}
          />
        </div>

        {/* Right: State Details, Ranking Table & Forecast View */}
        <div className="lg:col-span-7 space-y-4">
          {stateViewMode === "forecast" ? (
            <>
              {/* Controls Grid */}
              <div className="rounded border border-border bg-surface-1 p-4 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                  <div>
                    <label
                      htmlFor="state-economy-select"
                      className="block text-2xs font-mono font-medium text-fg-muted mb-1"
                    >
                      State Economy
                    </label>
                    <select
                      id="state-economy-select"
                      value={selectedStateCode}
                      onChange={(e) => onSelectStateCode(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 rounded border border-border bg-surface-2 text-fg focus:outline-none focus:ring-1 focus:ring-brand"
                    >
                      {availableStates.map((st) => (
                        <option key={st.state_code} value={st.state_code}>
                          {st.state_name} ({st.state_code}) — {st.share_of_gdp_pct}% GDP
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="state-indicator-select"
                      className="block text-2xs font-mono font-medium text-fg-muted mb-1"
                    >
                      Indicator
                    </label>
                    <select
                      id="state-indicator-select"
                      value={selectedStateIndicator}
                      onChange={(e) => onSelectStateIndicator(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 rounded border border-border bg-surface-2 text-fg focus:outline-none focus:ring-1 focus:ring-brand"
                    >
                      <option value="gsdp_growth">Real GSDP Growth Rate (%)</option>
                      <option value="gsdp_constant">Constant GSDP (Base 2011-12) (₹ Cr)</option>
                      <option value="gsdp_current">Nominal GSDP (Current Prices) (₹ Cr)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="state-horizon-select"
                      className="block text-2xs font-mono font-medium text-fg-muted mb-1"
                    >
                      Horizon
                    </label>
                    <select
                      id="state-horizon-select"
                      value={selectedStateHorizon}
                      onChange={(e) => onSelectStateHorizon(Number(e.target.value))}
                      className="w-full text-xs px-2.5 py-1.5 rounded border border-border bg-surface-2 text-fg focus:outline-none focus:ring-1 focus:ring-brand"
                    >
                      <option value={1}>1 Year (FY 2024-25)</option>
                      <option value={2}>2 Years (FY 2024-25 to 2025-26)</option>
                      <option value={3}>3 Years (FY 2024-25 to 2026-27)</option>
                    </select>
                  </div>

                  <div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={onRefreshStateForecast}
                      disabled={loadingStateForecast}
                      className="w-full text-xs"
                    >
                      {loadingStateForecast ? "Forecasting..." : "Run Forecast"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* State Forecast Chart */}
              <ChartCard
                title={`${stateForecast?.state_name || selectedStateCode} — Econometric Trajectory`}
                subtitle={`Model: ${stateForecast?.model_name || "Auto Ensemble"} | Indicator: ${selectedStateIndicator}`}
                period="FY 2018-19 to FY 2026-27"
                sourceFooter="State Directorate of Economics and Statistics (DES) & RBI Handbook"
              >
                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={forecastSeries}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                      <XAxis dataKey="period" stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
                      <YAxis stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                      <Line
                        type="monotone"
                        dataKey="Actual"
                        stroke="#38bdf8"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        connectNulls={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="Forecast"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        dot={{ r: 4 }}
                        connectNulls={true}
                      />
                      <Line
                        type="monotone"
                        dataKey="UpperBound"
                        stroke="#a78bfa"
                        strokeWidth={1}
                        strokeDasharray="2 2"
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="LowerBound"
                        stroke="#a78bfa"
                        strokeWidth={1}
                        strokeDasharray="2 2"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </>
          ) : (
            /* Multi-State Comparison Matrix */
            <ChartCard
              title="Multi-State GSDP Comparison Matrix"
              subtitle="Comparative cross-sectional analysis across Maharashtra, Tamil Nadu, Uttar Pradesh, Karnataka, and Gujarat"
              sourceFooter="Official State DES Series"
            >
              <div className="h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={availableStates.map((st) => ({
                      name: st.state_code,
                      "Share of National GDP (%)": st.share_of_gdp_pct,
                      "Growth Rate (%)": st.latest_growth_rate,
                    }))}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                    <XAxis dataKey="name" stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
                    <YAxis stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                    <Bar dataKey="Share of National GDP (%)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Growth Rate (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          )}

          {/* Ranking Table of Ingested States */}
          <div className="rounded border border-border bg-surface-1 p-4 shadow-sm">
            <h4 className="text-xs font-semibold text-fg mb-3">
              Key State Economic Shares & Growth Rates
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-2xs font-mono text-fg-subtle uppercase">
                    <th className="text-left py-2">State</th>
                    <th className="text-right py-2">Code</th>
                    <th className="text-right py-2">National GDP Share</th>
                    <th className="text-right py-2">Latest Growth</th>
                    <th className="text-right py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {availableStates.map((st) => (
                    <tr key={st.state_code} className="hover:bg-surface-2/60 transition-colors">
                      <td className="py-2 text-fg font-medium">{st.state_name}</td>
                      <td className="py-2 text-right font-mono text-fg-muted">{st.state_code}</td>
                      <td className="py-2 text-right font-mono text-fg tabular-nums">
                        {st.share_of_gdp_pct ? `${st.share_of_gdp_pct}%` : "—"}
                      </td>
                      <td className="py-2 text-right font-mono text-positive tabular-nums">
                        {st.latest_growth_rate ? `${st.latest_growth_rate}%` : "—"}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectStateCode(st.state_code)}
                          className={cn(
                            "px-2 py-0.5 rounded text-2xs font-mono transition-colors",
                            selectedStateCode === st.state_code
                              ? "bg-brand text-slate-950 font-bold"
                              : "bg-surface-2 text-fg hover:bg-surface-3"
                          )}
                        >
                          {selectedStateCode === st.state_code ? "Selected" : "Select"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
