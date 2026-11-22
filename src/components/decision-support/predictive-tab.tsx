"use client";

import { ChartCard } from "@/components/data/chart-card";
import { useChartTheme } from "@/components/ui/chart-tooltip";
import type { PredictiveEconomicAnalysisResponse, PredictiveIndicatorForecast } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface PredictiveTabProps {
  predictiveData: PredictiveEconomicAnalysisResponse | null;
}

export function PredictiveTab({ predictiveData }: PredictiveTabProps) {
  const { grid, axis, tick, tooltipStyle } = useChartTheme();
  const [selectedForecastCode, setSelectedForecastCode] = useState<string>("gdp_real_growth");

  const activeForecast = predictiveData?.forecasts.find(
    (f: PredictiveIndicatorForecast) => f.indicator_code === selectedForecastCode
  );

  const chartSeries = [
    ...(activeForecast?.forecast_points ?? []).map((p) => ({
      period: p.observation_period,
      Forecast: p.value,
      LowerBound: p.lower_bound,
      UpperBound: p.upper_bound,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Geographic Scope & Provenance Disclaimer */}
      <div className="rounded border border-info/30 bg-surface-1 p-4 text-xs space-y-1 text-fg-muted shadow-sm">
        <div className="flex items-center gap-2 font-semibold text-fg">
          <span className="h-2 w-2 rounded-full bg-info" />
          <span>Geographic Scope & Provenance Protocol</span>
        </div>
        <p className="leading-relaxed">
          Predictive multi-indicator forecasts are generated using econometric time-series models
          trained on verified historical National Accounts and Price Index series from MoSPI.
          Geographic Scope is strictly <strong>National (All-India Consolidated)</strong> and does
          not substitute state-level accounts.
        </p>
      </div>

      {/* Indicator Selection Pills */}
      <div className="flex flex-wrap gap-2">
        {predictiveData?.forecasts.map((f: PredictiveIndicatorForecast) => (
          <button
            key={f.indicator_code}
            type="button"
            onClick={() => setSelectedForecastCode(f.indicator_code)}
            className={cn(
              "px-3 py-1.5 rounded text-xs font-medium transition-colors border",
              selectedForecastCode === f.indicator_code
                ? "bg-brand text-slate-950 font-semibold border-brand shadow-xs"
                : "bg-surface-1 text-fg-muted border-border hover:bg-surface-2 hover:text-fg"
            )}
          >
            {f.indicator_name}
          </button>
        ))}
      </div>

      {/* Main Chart */}
      <ChartCard
        title={`${activeForecast?.indicator_name || "Indicator"} — Multi-Horizon Projection`}
        subtitle={`Econometric Model: ${activeForecast?.model_name || "Auto Ensemble"} | Target Metric: ${activeForecast?.indicator_name}`}
        period={`Horizon: ${activeForecast?.horizon || 3} periods`}
        sourceFooter="MoSPI National Series & Time-Series Projections"
      >
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey="period" stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
              <YAxis stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Line
                type="monotone"
                dataKey="Forecast"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ r: 4 }}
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
    </div>
  );
}
