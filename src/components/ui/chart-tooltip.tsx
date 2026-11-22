"use client";

import { useTheme } from "@/components/theme-provider";
import { CHART_THEME_DARK, CHART_THEME_LIGHT } from "@/lib/chart-theme";

export function useChartTheme() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const tokens = isDark ? CHART_THEME_DARK : CHART_THEME_LIGHT;

  return {
    isDark,
    grid: tokens.grid,
    axis: tokens.axis,
    tick: tokens.text,
    tooltipBg: tokens.tooltipBg,
    tooltipBorder: tokens.tooltipBorder,
    tooltipStyle: {
      backgroundColor: tokens.tooltipBg,
      borderRadius: "6px",
      border: `1px solid ${tokens.tooltipBorder}`,
      boxShadow: isDark ? "0 4px 12px rgba(0, 0, 0, 0.5)" : "0 4px 12px rgba(0, 0, 0, 0.08)",
      padding: "8px 12px",
      color: isDark ? "#f8fafc" : "#0f172a",
      fontSize: "12px",
      fontFamily: "var(--font-geist-mono), monospace",
    } as React.CSSProperties,
  };
}
