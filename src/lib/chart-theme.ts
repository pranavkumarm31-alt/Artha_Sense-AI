/**
 * ArthaSense AI — Centralized Chart Theme & Color Ramp Tokens
 *
 * Designed for Bloomberg/Linear institutional aesthetic.
 * All categorical palettes are color-blind verified across dark and light surfaces.
 */

export interface ChartThemeTokens {
  grid: string;
  axis: string;
  text: string;
  tooltipBg: string;
  tooltipBorder: string;
  crosshair: string;
}

export const CHART_THEME_DARK: ChartThemeTokens = {
  grid: "rgba(255, 255, 255, 0.06)",
  axis: "rgba(255, 255, 255, 0.2)",
  text: "#94a3b8",
  tooltipBg: "#111622",
  tooltipBorder: "rgba(255, 255, 255, 0.12)",
  crosshair: "rgba(255, 255, 255, 0.15)",
};

export const CHART_THEME_LIGHT: ChartThemeTokens = {
  grid: "rgba(0, 0, 0, 0.06)",
  axis: "rgba(0, 0, 0, 0.18)",
  text: "#64748b",
  tooltipBg: "#ffffff",
  tooltipBorder: "rgba(0, 0, 0, 0.1)",
  crosshair: "rgba(0, 0, 0, 0.15)",
};

/**
 * Categorical series colors (8 hues)
 */
export const CATEGORICAL_COLORS = [
  "#38bdf8", // Sky / Primary observation
  "#818cf8", // Indigo / Secondary
  "#34d399", // Emerald / Growth / Positive
  "#fbbf24", // Amber / Anomaly / Primary Articles
  "#f87171", // Rose / Inflation / Risk
  "#a78bfa", // Purple / Forecast
  "#2dd4bf", // Teal / Services
  "#fb923c", // Orange / Industry / Manufacturing
];

/**
 * Indicator-specific default colors
 */
export const INDICATOR_COLORS = {
  gdp: "#38bdf8",
  cpi: "#f87171",
  wpi: "#fbbf24",
  iip: "#34d399",
  forecast: "#a78bfa",
  baseline: "#64748b",
  rbiBand: "rgba(248, 113, 113, 0.12)",
};

/**
 * Sequential color ramp (5 levels for state map)
 */
export const STATE_SEQUENTIAL_RAMP = [
  "#bae6fd", // Lowest GSDP
  "#7dd3fc",
  "#38bdf8",
  "#0284c7",
  "#0369a1", // Highest GSDP
];

/**
 * Diverging color ramp (5 levels for delta vs baseline)
 */
export const DIVERGING_RAMP = {
  negativeHigh: "#dc2626",
  negativeLow: "#fca5a5",
  neutral: "#94a3b8",
  positiveLow: "#86efac",
  positiveHigh: "#16a34a",
};

/**
 * Economic Polarity Configuration
 */
export type EconomicPolarity = "higher-is-better" | "lower-is-better" | "target-band" | "neutral";

export interface IndicatorMeta {
  polarity: EconomicPolarity;
  target?: {
    mid: number;
    lower: number;
    upper: number;
    unit: string;
    source: string;
  };
}

export const INDICATOR_POLARITY: Record<string, IndicatorMeta> = {
  gdp_real_growth: { polarity: "higher-is-better" },
  gdp: { polarity: "higher-is-better" },
  iip_growth: { polarity: "higher-is-better" },
  iip: { polarity: "higher-is-better" },
  cpi_inflation: {
    polarity: "target-band",
    target: {
      mid: 4.0,
      lower: 2.0,
      upper: 6.0,
      unit: "%",
      source: "RBI Inflation Targeting Framework (4% ± 2%)",
    },
  },
  cpi: {
    polarity: "target-band",
    target: {
      mid: 4.0,
      lower: 2.0,
      upper: 6.0,
      unit: "%",
      source: "RBI Inflation Targeting Framework (4% ± 2%)",
    },
  },
  wpi_inflation: { polarity: "lower-is-better" },
  wpi: { polarity: "lower-is-better" },
};

/**
 * Evaluate whether an indicator value is desirable based on its economic polarity
 */
export function getPolarityStatus(
  indicatorKey: string,
  value: number | null,
  delta: number | null
): "positive" | "negative" | "warning" | "neutral" {
  if (value === null || !Number.isFinite(value)) return "neutral";

  const meta = INDICATOR_POLARITY[indicatorKey] || { polarity: "neutral" };

  if (meta.polarity === "target-band" && meta.target) {
    if (value >= meta.target.lower && value <= meta.target.upper) {
      return "positive";
    }
    return "negative";
  }

  if (meta.polarity === "higher-is-better") {
    if (delta !== null && Number.isFinite(delta)) {
      return delta >= 0 ? "positive" : "negative";
    }
    return value >= 0 ? "positive" : "negative";
  }

  if (meta.polarity === "lower-is-better") {
    if (delta !== null && Number.isFinite(delta)) {
      return delta <= 0 ? "positive" : "negative";
    }
    return value <= 4.0 ? "positive" : "warning";
  }

  return "neutral";
}
