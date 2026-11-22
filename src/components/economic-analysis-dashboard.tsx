"use client";

import { useEffect, useState } from "react";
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

type IndicatorCode =
  | "gdp_real_growth"
  | "gva_agriculture"
  | "gva_industry"
  | "gva_services"
  | "cpi_inflation"
  | "wpi_inflation"
  | "iip_growth";

interface AnalysisPoint {
  observation_start: string;
  observation_period: string;
  value: number;
  value_type: "official" | "calculated" | "forecast" | "scenario" | null;
  period_change: number | null;
  year_on_year_change: number | null;
  moving_average_3: number | null;
  moving_average_6: number | null;
  moving_average_12: number | null;
  rolling_volatility_3: number | null;
  deviation_from_ma: number | null;
}

interface TrendResponse {
  indicator_code: IndicatorCode;
  frequency: "monthly" | "quarterly";
  observation_count: number;
  sample_start: string | null;
  sample_end: string | null;
  trend: string;
  change_direction: string;
  latest: AnalysisPoint | null;
  series: AnalysisPoint[];
  methodology: string;
}

interface Correlation {
  left_indicator: IndicatorCode;
  right_indicator: IndicatorCode;
  correlation: number | null;
  sample_size: number;
  alignment: string;
  caveat: string;
}

interface Insight {
  indicator: string;
  observation_period: string;
  actual_value: number;
  comparison_period: string;
  comparison_value: number;
  magnitude: number;
  magnitude_unit: string;
  year_on_year_change: number | null;
  classification: "positive" | "negative" | "neutral";
  evidence_strength: "high" | "limited";
  trend: string;
  insight: string;
  calculation: string;
  source: string;
  source_url: string;
  interpretation: string;
}

const indicators: { value: IndicatorCode; label: string }[] = [
  { value: "gdp_real_growth", label: "GDP Growth" },
  { value: "gva_agriculture", label: "GVA Agriculture" },
  { value: "gva_industry", label: "GVA Industry" },
  { value: "gva_services", label: "GVA Services" },
  { value: "cpi_inflation", label: "CPI Inflation" },
  { value: "wpi_inflation", label: "WPI Inflation" },
  { value: "iip_growth", label: "IIP Growth" },
];

async function fetchAnalysisJson(url: string) {
  const response = await fetch(url);
  const payload = await response.json();
  if (!response.ok || payload?.error) {
    throw new Error(payload?.error ?? "Analysis request failed.");
  }
  return payload;
}

export function EconomicAnalysisDashboard() {
  const [indicator, setIndicator] = useState<IndicatorCode>("gdp_real_growth");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [chartMode, setChartMode] = useState<"trend" | "growth" | "all">("trend");
  const [trend, setTrend] = useState<TrendResponse | null>(null);
  const [correlations, setCorrelations] = useState<Correlation[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [sectors, setSectors] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ indicator });
    if (start) params.set("start", start);
    if (end) params.set("end", end);

    Promise.allSettled([
      fetchAnalysisJson(`/api/analysis?view=trends&${params.toString()}`),
      fetchAnalysisJson(
        `/api/analysis?view=correlations&${start ? `start=${start}&` : ""}${end ? `end=${end}` : ""}`
      ),
      fetchAnalysisJson(
        `/api/analysis?view=insights&${start ? `start=${start}&` : ""}${end ? `end=${end}` : ""}`
      ),
      fetchAnalysisJson(
        `/api/analysis?view=sectors&${start ? `start=${start}&` : ""}${end ? `end=${end}` : ""}`
      ),
    ])
      .then(([trendRes, correlationRes, insightRes, sectorRes]) => {
        if (cancelled) return;
        if (trendRes.status === "fulfilled") {
          setTrend(trendRes.value as TrendResponse);
        } else {
          setTrend(null);
          setError(
            trendRes.reason instanceof Error
              ? trendRes.reason.message
              : "Trend analysis unavailable."
          );
        }
        if (correlationRes.status === "fulfilled" && Array.isArray(correlationRes.value)) {
          setCorrelations(correlationRes.value as Correlation[]);
        } else {
          setCorrelations([]);
        }
        if (insightRes.status === "fulfilled" && Array.isArray(insightRes.value)) {
          setInsights(insightRes.value as Insight[]);
        } else {
          setInsights([]);
        }
        if (
          sectorRes.status === "fulfilled" &&
          sectorRes.value &&
          Array.isArray(sectorRes.value.sectors)
        ) {
          setSectors(sectorRes.value.sectors);
        } else {
          setSectors([]);
        }
      })
      .catch((requestError) => {
        if (!cancelled)
          setError(requestError instanceof Error ? requestError.message : "Analysis unavailable.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [indicator, start, end]);

  const chartData = (trend?.series ?? []).map((point) => ({
    period: point.observation_period,
    value: point.value,
    movingAverage3: point.moving_average_3,
    movingAverage6: point.moving_average_6,
    periodChange: point.period_change,
    yearOnYear: point.year_on_year_change,
  }));

  const classificationStyles: Record<Insight["classification"], string> = {
    positive:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300",
    negative:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300",
    neutral:
      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
  };

  return (
    <div className="space-y-6">
      <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
        <div className="grid gap-4 md:grid-cols-4 md:items-end">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Indicator
            <select
              value={indicator}
              onChange={(event) => setIndicator(event.target.value as IndicatorCode)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {indicators.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Start date
            <input
              type="date"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            End date
            <input
              type="date"
              value={end}
              onChange={(event) => setEnd(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setStart("");
              setEnd("");
            }}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Reset date range
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-surface-1 border border-border rounded-lg shadow-sm p-8 text-center text-sm text-slate-500">
          Analyzing persisted observations...
        </div>
      ) : (
        <>
          <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Historical trend and moving averages
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {trend?.frequency === "quarterly" ? "Quarterly" : "Monthly"} observations.
                  Published values and derived metrics are identified separately.
                </p>
              </div>
              {trend && (
                <div className="flex gap-2 text-xs">
                  <span className="rounded-full border px-3 py-1">Trend: {trend.trend}</span>
                  <span className="rounded-full border px-3 py-1">
                    Change: {trend.change_direction}
                  </span>
                  <span className="rounded-full border px-3 py-1">N={trend.observation_count}</span>
                </div>
              )}
            </div>
            {trend?.latest && (
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-700/60">
                  <p className="text-xs text-slate-500">
                    Latest value ({trend.latest.observation_period})
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {trend.latest.value.toFixed(2)}%
                    <span className="ml-2 text-xs font-normal capitalize text-slate-500">
                      {trend.latest.value_type ?? "unclassified"}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-700/60">
                  <p className="text-xs text-slate-500">
                    {trend.frequency === "quarterly"
                      ? "Quarter-over-quarter (QoQ)"
                      : "Month-over-month (MoM)"}
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {trend.latest.period_change === null
                      ? "N/A"
                      : `${trend.latest.period_change > 0 ? "+" : ""}${trend.latest.period_change.toFixed(2)} pp`}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/70 p-3 dark:border-slate-700/60">
                  <p className="text-xs text-slate-500">
                    Year-on-year change (
                    {trend.frequency === "quarterly" ? "same quarter" : "same month"})
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {trend.latest.year_on_year_change === null
                      ? "N/A"
                      : `${trend.latest.year_on_year_change > 0 ? "+" : ""}${trend.latest.year_on_year_change.toFixed(2)} pp`}
                  </p>
                </div>
              </div>
            )}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setChartMode("trend")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${chartMode === "trend" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
                >
                  Trend & MAs
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode("growth")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${chartMode === "growth" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
                >
                  {trend?.frequency === "quarterly" ? "QoQ & YoY Growth" : "MoM & YoY Growth"}
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode("all")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${chartMode === "all" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
                >
                  All Metrics
                </button>
              </div>
            </div>
            <div className="h-80">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="period" tick={{ fontSize: 11 }} minTickGap={24} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    {(chartMode === "trend" || chartMode === "all") && (
                      <>
                        <Line
                          type="monotone"
                          dataKey="value"
                          name="Observation (%)"
                          stroke="#64748b"
                          dot={false}
                          strokeWidth={2}
                        />
                        <Line
                          type="monotone"
                          dataKey="movingAverage3"
                          name="3-period MA"
                          stroke="#2563eb"
                          dot={false}
                          strokeWidth={1.5}
                        />
                        <Line
                          type="monotone"
                          dataKey="movingAverage6"
                          name="6-period MA"
                          stroke="#f97316"
                          dot={false}
                          strokeWidth={1.5}
                        />
                      </>
                    )}
                    {(chartMode === "growth" || chartMode === "all") && (
                      <>
                        <Line
                          type="monotone"
                          dataKey="periodChange"
                          name={
                            trend?.frequency === "quarterly" ? "QoQ Change (pp)" : "MoM Change (pp)"
                          }
                          stroke="#8b5cf6"
                          dot={{ r: 2 }}
                          strokeWidth={1.5}
                        />
                        <Line
                          type="monotone"
                          dataKey="yearOnYear"
                          name="YoY Change (pp)"
                          stroke="#10b981"
                          dot={{ r: 2 }}
                          strokeWidth={1.5}
                        />
                      </>
                    )}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No observations are available for this indicator and date range.
                </div>
              )}
            </div>
            {trend && trend.series.length > 0 && (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-700">
                    <tr>
                      <th className="py-2 pr-4">Period</th>
                      <th className="py-2 pr-4">Value</th>
                      <th className="py-2 pr-4">Value type</th>
                      <th className="py-2 pr-4">
                        {trend?.frequency === "quarterly" ? "QoQ change" : "MoM change"}
                      </th>
                      <th className="py-2">Year-on-year change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trend.series
                      .slice(-12)
                      .reverse()
                      .map((point) => (
                        <tr
                          key={`${trend.indicator_code}-${trend.frequency}-${point.observation_start}-${point.observation_period}`}
                          className="border-b border-slate-100 dark:border-slate-800"
                        >
                          <td className="py-2 pr-4">{point.observation_period}</td>
                          <td className="py-2 pr-4">{point.value.toFixed(2)}%</td>
                          <td className="py-2 pr-4 capitalize">
                            {point.value_type ?? "unclassified"}
                          </td>
                          <td className="py-2 pr-4">
                            {point.period_change === null
                              ? "N/A"
                              : `${point.period_change > 0 ? "+" : ""}${point.period_change.toFixed(2)} pp`}
                          </td>
                          <td className="py-2">
                            {point.year_on_year_change === null
                              ? "N/A"
                              : `${point.year_on_year_change > 0 ? "+" : ""}${point.year_on_year_change.toFixed(2)} pp`}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-slate-500">
                  Rate differences are percentage-point (pp) changes. N/A means a valid prior period
                  is not available; no values are imputed.
                </p>
              </div>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Correlation analysis
              </h3>
              {correlations.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {correlations.map((item) => (
                    <div
                      key={`${item.left_indicator}-${item.right_indicator}-${item.alignment}`}
                      className="rounded-xl border border-slate-200/70 p-3 text-sm dark:border-slate-700/60"
                    >
                      <div className="flex justify-between gap-3">
                        <strong>
                          {item.left_indicator} vs {item.right_indicator}
                        </strong>
                        <span>
                          {item.correlation === null ? "N/A" : item.correlation.toFixed(3)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        N={item.sample_size} · {item.alignment}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{item.caveat}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  No aligned correlations are available.
                </p>
              )}
            </section>

            <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Sector analysis
              </h3>
              {sectors.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {sectors.map((sector) => (
                    <div
                      key={`sector-${String(sector.sector)}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200/70 p-3 text-sm dark:border-slate-700/60"
                    >
                      <div>
                        <strong>{String(sector.sector)}</strong>
                        <p className="text-xs text-slate-500">
                          Trend: {String(sector.trend)} · N={String(sector.observation_count)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span>
                          {String(
                            (sector.latest as Record<string, unknown> | undefined)?.value ?? "N/A"
                          )}
                        </span>
                        <p className="text-xs capitalize text-slate-500">
                          {String(
                            (sector.latest as Record<string, unknown> | undefined)?.value_type ??
                              "unclassified"
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  No GVA sector observations are currently persisted.
                </p>
              )}
            </section>
          </div>

          <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Economic insights
            </h3>
            {insights.length > 0 ? (
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {insights.map((insight) => (
                  <article
                    key={`${insight.indicator}-${insight.observation_period}-${insight.classification}-${insight.calculation.slice(0, 32)}`}
                    className={`rounded-xl border p-4 ${classificationStyles[insight.classification]}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <strong>{insight.indicator}</strong>
                      <span className="text-xs uppercase">{insight.classification}</span>
                    </div>
                    <p className="mt-2 text-sm">{insight.insight}</p>
                    <p className="mt-2 text-xs opacity-80">
                      Calculation: {insight.calculation}. {insight.interpretation}
                    </p>
                    <p className="mt-2 text-xs">
                      Evidence: {insight.evidence_strength} ·{" "}
                      <a
                        href={insight.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        {insight.source}
                      </a>
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                No meaningful latest-period insights are available.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
