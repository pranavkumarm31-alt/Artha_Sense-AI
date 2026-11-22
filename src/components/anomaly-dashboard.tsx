"use client";

import { useCallback, useEffect, useState } from "react";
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

interface Anomaly {
  indicator_code: string;
  indicator_name: string;
  observation_period: string;
  observation_start: string;
  actual_value: number;
  expected_value: number;
  expected_lower?: number | null;
  expected_upper?: number | null;
  absolute_deviation: number;
  percentage_deviation: number | null;
  anomaly_score: number;
  detection_method: string;
  severity: "low" | "medium" | "high";
  detected_at: string;
  source_name: string | null;
  source_url: string | null;
  model_version: string;
  explanation: string;
}

interface TimelinePoint {
  observation_period: string;
  observation_start: string;
  actual_value: number;
  expected_value: number | null;
  expected_lower: number | null;
  expected_upper: number | null;
  is_anomaly: boolean;
  anomaly_score: number | null;
  severity: "low" | "medium" | "high" | null;
}

interface Summary {
  total: number;
  low: number;
  medium: number;
  high: number;
  by_indicator: Record<string, number>;
}

const indicators: { value: IndicatorCode; label: string; frequency: "quarterly" | "monthly" }[] = [
  { value: "gdp_real_growth", label: "GDP Real Growth", frequency: "quarterly" },
  { value: "gva_agriculture", label: "GVA Agriculture", frequency: "quarterly" },
  { value: "gva_industry", label: "GVA Industry", frequency: "quarterly" },
  { value: "gva_services", label: "GVA Services", frequency: "quarterly" },
  { value: "cpi_inflation", label: "CPI Inflation", frequency: "monthly" },
  { value: "wpi_inflation", label: "WPI Inflation", frequency: "monthly" },
  { value: "iip_growth", label: "IIP Growth", frequency: "monthly" },
];

const methods = [
  {
    value: "zscore",
    label: "Historical Z-score",
    description:
      "Evaluates each observation against the expanding historical mean and standard deviation.",
  },
  {
    value: "rolling",
    label: "Rolling Z-score",
    description:
      "Evaluates deviations against a moving window (4 quarters or 12 months) of recent observations.",
  },
  {
    value: "isolation_forest",
    label: "Isolation Forest",
    description:
      "Unsupervised machine learning isolation trees scoring multi-dimensional feature deviance.",
  },
  {
    value: "seasonal_residual",
    label: "Seasonal Residual",
    description:
      "Additive seasonal decomposition isolating trend and seasonal residuals (requires >= 2 cycles).",
  },
];

export function AnomalyDashboard() {
  const [indicator, setIndicator] = useState<IndicatorCode>("gdp_real_growth");
  const [method, setMethod] = useState("zscore");
  const [threshold, setThreshold] = useState(2.5);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [detected, setDetected] = useState<Anomaly[] | null>(null);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [baselineSeries, setBaselineSeries] = useState<
    Array<{ observation_period: string; value: number }>
  >([]);
  const [lastDetectionInfo, setLastDetectionInfo] = useState<{
    indicator: string;
    method: string;
    count: number;
    total: number;
    threshold: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedIndicatorMeta = indicators.find((item) => item.value === indicator);
  const isQuarterly = selectedIndicatorMeta?.frequency === "quarterly";

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ indicator, method });
      if (start) params.set("start", start);
      if (end) params.set("end", end);
      const trendParams = new URLSearchParams({ indicator });
      if (start) trendParams.set("start", start);
      if (end) trendParams.set("end", end);

      const [summaryRes, anomalyRes, trendRes] = await Promise.allSettled([
        fetch("/api/anomalies?view=summary", { cache: "no-store" }).then((response) =>
          response.json()
        ),
        fetch(`/api/anomalies?${params.toString()}`, { cache: "no-store" }).then((response) =>
          response.json()
        ),
        fetch(`/api/analysis?view=trends&${trendParams.toString()}`, { cache: "no-store" }).then(
          (response) => response.json()
        ),
      ]);

      if (summaryRes.status === "fulfilled" && !summaryRes.value.error) {
        setSummary(summaryRes.value as Summary);
      }
      if (anomalyRes.status === "fulfilled") {
        if (anomalyRes.value.error) throw new Error(anomalyRes.value.error);
        setAnomalies(Array.isArray(anomalyRes.value) ? (anomalyRes.value as Anomaly[]) : []);
      }
      if (
        trendRes.status === "fulfilled" &&
        trendRes.value &&
        Array.isArray(trendRes.value.series)
      ) {
        setBaselineSeries(
          trendRes.value.series.map((item: { observation_period: string; value: number }) => ({
            observation_period: item.observation_period,
            value: item.value,
          }))
        );
      } else {
        setBaselineSeries([]);
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Anomaly data unavailable.");
    } finally {
      setLoading(false);
    }
  }, [indicator, method, start, end]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleIndicatorChange = (newIndicator: IndicatorCode) => {
    setIndicator(newIndicator);
    setDetected(null);
    setTimeline([]);
    setLastDetectionInfo(null);
    setError(null);
  };

  const handleMethodChange = (newMethod: string) => {
    setMethod(newMethod);
    setDetected(null);
    setTimeline([]);
    setLastDetectionInfo(null);
    setError(null);
  };

  const detect = async () => {
    setLoading(true);
    setError(null);
    try {
      const rollingWindow = isQuarterly ? 4 : 12;
      const body = {
        indicator_code: indicator,
        methods: [method],
        threshold,
        rolling_window: rollingWindow,
        contamination: 0.05,
        start: start || null,
        end: end || null,
        persist: true,
      };
      const response = await fetch("/api/anomalies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Anomaly detection failed.");
      }
      const detectedAnomalies: Anomaly[] = payload.anomalies ?? [];
      const timelinePoints: TimelinePoint[] = payload.timeline ?? [];
      setDetected(detectedAnomalies);
      setTimeline(timelinePoints);
      setLastDetectionInfo({
        indicator: selectedIndicatorMeta?.label ?? indicator,
        method: methods.find((m) => m.value === method)?.label ?? method,
        count: detectedAnomalies.length,
        total: payload.observation_count ?? timelinePoints.length,
        threshold,
      });
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Anomaly detection failed.");
    } finally {
      setLoading(false);
    }
  };

  const activeAnomalies = detected !== null ? detected : anomalies;
  const anomaliesMap = new Map<string, Anomaly>();
  for (const anom of activeAnomalies) {
    anomaliesMap.set(anom.observation_period, anom);
  }

  // Construct chart data points
  let chartData: Array<{
    period: string;
    actual: number;
    expected: number | null;
    lower: number | null;
    upper: number | null;
    anomaly: number | null;
  }> = [];

  if (timeline.length > 0) {
    chartData = timeline.map((pt) => ({
      period: pt.observation_period,
      actual: pt.actual_value,
      expected: pt.expected_value,
      lower: pt.expected_lower,
      upper: pt.expected_upper,
      anomaly: pt.is_anomaly ? pt.actual_value : null,
    }));
  } else if (baselineSeries.length > 0) {
    chartData = baselineSeries.map((point) => {
      const matched = anomaliesMap.get(point.observation_period);
      return {
        period: point.observation_period,
        actual: point.value,
        expected: matched ? matched.expected_value : null,
        lower: matched ? (matched.expected_lower ?? null) : null,
        upper: matched ? (matched.expected_upper ?? null) : null,
        anomaly: matched ? matched.actual_value : null,
      };
    });
  } else if (activeAnomalies.length > 0) {
    chartData = activeAnomalies.map((item) => ({
      period: item.observation_period,
      actual: item.actual_value,
      expected: item.expected_value,
      lower: item.expected_lower ?? null,
      upper: item.expected_upper ?? null,
      anomaly: item.actual_value,
    }));
  }

  const cards = [
    {
      label: "Total Persisted",
      value: summary?.total ?? 0,
      color: "text-slate-900 dark:text-white",
    },
    { label: "High Severity", value: summary?.high ?? 0, color: "text-red-600" },
    { label: "Medium Severity", value: summary?.medium ?? 0, color: "text-amber-600" },
    { label: "Low Severity", value: summary?.low ?? 0, color: "text-blue-600" },
  ];

  const activeMethodMeta = methods.find((m) => m.value === method);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-surface-1 border border-border rounded-lg shadow-sm p-5"
          >
            <p className="text-xs font-semibold uppercase text-slate-500">{card.label}</p>
            <p className={`mt-2 text-3xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </section>

      <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
        <div className="grid gap-4 md:grid-cols-[1.2fr_1.2fr_0.8fr_1.4fr_auto] md:items-end">
          <label className="text-xs font-semibold text-slate-500">
            Indicator
            <select
              value={indicator}
              onChange={(event) => handleIndicatorChange(event.target.value as IndicatorCode)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {indicators.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label} ({item.frequency === "quarterly" ? "Quarterly" : "Monthly"})
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-500">
            Detection Algorithm
            <select
              value={method}
              onChange={(event) => handleMethodChange(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {methods.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-500">
            Z-score threshold
            <input
              type="number"
              min="1"
              max="6"
              step="0.1"
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              disabled={method === "isolation_forest"}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-semibold text-slate-500">
              Start
              <input
                type="date"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="text-xs font-semibold text-slate-500">
              End
              <input
                type="date"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => void detect()}
            disabled={loading}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            {loading ? "Scanning..." : "Run detection"}
          </button>
        </div>

        {activeMethodMeta && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            <strong>Method logic:</strong> {activeMethodMeta.description}{" "}
            {isQuarterly
              ? "Quarterly series adapts rolling window to 4 quarters (1 year)."
              : "Monthly series uses standard 12-month annual cycle."}
          </p>
        )}
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-200">
          <strong>Detection Error:</strong> {error}
        </div>
      )}

      {lastDetectionInfo && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200">
          Scan complete for <strong>{lastDetectionInfo.indicator}</strong> using{" "}
          <strong>{lastDetectionInfo.method}</strong> across {lastDetectionInfo.total} observations:{" "}
          <span className="font-semibold text-blue-700 dark:text-blue-300">
            {lastDetectionInfo.count}{" "}
            {lastDetectionInfo.count === 1 ? "anomaly detected" : "anomalies detected"}
          </span>{" "}
          {lastDetectionInfo.method !== "Isolation Forest"
            ? `(threshold: ${lastDetectionInfo.threshold}σ).`
            : "(contamination: 5%)."}
        </div>
      )}

      <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Anomaly timeline</h3>
            <p className="mt-1 text-xs text-slate-500">
              Continuous observation history with expected baseline, normal ranges, and anomalous
              points highlighted in red.
            </p>
          </div>
          <span className="text-xs text-slate-400">
            {chartData.length} observation periods charted
          </span>
        </div>
        <div className="mt-4 h-80">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} minTickGap={20} />
                <YAxis tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
                <Tooltip
                  formatter={(value: unknown, name: string | undefined) => {
                    const num = typeof value === "number" ? value.toFixed(2) : String(value ?? "");
                    return [num, name ?? ""];
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual observation"
                  stroke="#64748b"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="expected"
                  name="Baseline (Expected)"
                  stroke="#3b82f6"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="upper"
                  name="Upper bound"
                  stroke="#94a3b8"
                  strokeDasharray="2 2"
                  strokeWidth={1}
                  dot={false}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="lower"
                  name="Lower bound"
                  stroke="#94a3b8"
                  strokeDasharray="2 2"
                  strokeWidth={1}
                  dot={false}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="anomaly"
                  name="Detected Anomaly"
                  stroke="#dc2626"
                  strokeWidth={0}
                  dot={{ r: 6, fill: "#dc2626", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No observations available for this indicator and date range. Click &ldquo;Run
              detection&rdquo; above to scan observations.
            </div>
          )}
        </div>
      </section>

      <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Anomaly details</h3>
          <span className="text-xs font-medium text-slate-500">
            {activeAnomalies.length} {activeAnomalies.length === 1 ? "record" : "records"}
          </span>
        </div>

        {activeAnomalies.length > 0 ? (
          <div className="mt-4 space-y-3">
            {activeAnomalies.slice(0, 30).map((item) => {
              const rangeLower = item.expected_lower ?? null;
              const rangeUpper = item.expected_upper ?? null;
              return (
                <article
                  key={`${item.indicator_code}-${item.observation_period}-${item.detection_method}`}
                  className="rounded-xl border border-slate-200/70 p-4 transition hover:border-slate-300 dark:border-slate-700/60 dark:hover:border-slate-600"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <strong>
                      {item.indicator_name} · {item.observation_period}
                    </strong>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.detection_method}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.severity === "high"
                            ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                            : item.severity === "medium"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                              : "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                        }`}
                      >
                        {item.severity} severity
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                    Actual <span className="font-semibold">{item.actual_value.toFixed(2)}</span> ·
                    Baseline <span className="font-semibold">{item.expected_value.toFixed(2)}</span>
                    {rangeLower !== null && rangeUpper !== null
                      ? ` · Expected normal range [${rangeLower.toFixed(2)}, ${rangeUpper.toFixed(2)}]`
                      : ""}{" "}
                    · Deviation{" "}
                    {item.absolute_deviation > 0
                      ? `+${item.absolute_deviation.toFixed(2)}`
                      : item.absolute_deviation.toFixed(2)}{" "}
                    · Score {item.anomaly_score.toFixed(3)}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {item.explanation}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Algorithm: {item.detection_method} · Model: {item.model_version} ·{" "}
                    {item.source_name && item.source_url ? (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {item.source_name}
                      </a>
                    ) : (
                      "Official MoSPI observation"
                    )}
                  </p>
                </article>
              );
            })}
          </div>
        ) : lastDetectionInfo ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
            ✓ <strong>No anomalies detected:</strong> All {lastDetectionInfo.total} observations for{" "}
            {lastDetectionInfo.indicator} fall strictly within normal statistical thresholds for{" "}
            {lastDetectionInfo.method}.
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No anomaly records persisted for this indicator and method. Click &ldquo;Run
            detection&rdquo; above to perform statistical analysis on official observations.
          </p>
        )}
      </section>

      {summary?.by_indicator && Object.keys(summary.by_indicator).length > 0 && (
        <section className="bg-surface-1 border border-border rounded-lg shadow-sm p-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Persisted Anomalies by Indicator
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(summary.by_indicator).map(([code, count]) => (
              <span
                key={code}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {code}: <strong>{count}</strong>
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
