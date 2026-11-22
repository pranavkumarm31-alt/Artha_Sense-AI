"use client";

import { StatusPill } from "@/components/data/status-pill";
import {
  REFRESH_INTERVALS,
  useIndicatorData,
} from "@/components/providers/indicator-data-provider";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { SimpleTooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Bot, Moon, RefreshCw, Sparkles, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function getBreadcrumb(pathname: string): { section: string; title: string } {
  if (pathname === "/") return { section: "Overview", title: "Executive Dashboard" };
  if (pathname === "/indicators/gdp")
    return { section: "Indicators", title: "Gross Domestic Product (GDP)" };
  if (pathname === "/indicators/cpi")
    return { section: "Indicators", title: "Consumer Price Index (CPI)" };
  if (pathname === "/indicators/wpi")
    return { section: "Indicators", title: "Wholesale Price Index (WPI)" };
  if (pathname === "/indicators/iip")
    return { section: "Indicators", title: "Industrial Production (IIP)" };
  if (pathname === "/analysis") return { section: "Analytics", title: "Economic Trend Analysis" };
  if (pathname === "/forecasting")
    return { section: "Analytics", title: "AI Economic Forecasting" };
  if (pathname === "/anomalies")
    return { section: "Analytics", title: "Economic Anomaly Detection" };
  if (pathname === "/states")
    return { section: "Intelligence", title: "State Economic Intelligence" };
  if (pathname === "/simulator")
    return { section: "Tools", title: "Macroeconomic Impact Simulator" };
  if (pathname === "/risk")
    return { section: "Intelligence", title: "Sector & Macro Risk Intelligence" };
  if (pathname === "/insights") return { section: "Intelligence", title: "AI Decision Insights" };
  if (pathname === "/research") return { section: "Tools", title: "Research Assistant" };
  if (pathname === "/settings") return { section: "Preferences", title: "Client Settings" };
  return { section: "ArthaSense AI", title: "Economic Intelligence" };
}

export function TopBar() {
  const pathname = usePathname();
  const { section, title } = getBreadcrumb(pathname);
  const {
    status,
    lastSuccessfulFetch,
    refreshing,
    loadData,
    refreshIntervalMinutes,
    setRefreshIntervalMinutes,
    pythonServiceHealthy,
  } = useIndicatorData();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface-1/95 backdrop-blur-sm px-4 sm:px-6">
      {/* Breadcrumb / Title */}
      <div className="flex items-center gap-2 overflow-hidden">
        <span className="hidden sm:inline text-xs font-mono text-fg-subtle uppercase tracking-wider">
          {section}
        </span>
        <span className="hidden sm:inline text-fg-subtle">/</span>
        <h1 className="text-sm font-semibold text-fg tracking-tight truncate">{title}</h1>
      </div>

      {/* Status & Actions Bar */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Python Backend Health Dot */}
        <SimpleTooltip
          content={
            pythonServiceHealthy === true
              ? "Python Forecasting & Research Service Connected"
              : pythonServiceHealthy === false
                ? "Python Intelligence Service Unavailable (HTTP 503) — MoSPI core dashboard active"
                : "Checking Python Intelligence Service status..."
          }
        >
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-border bg-surface-2 text-2xs font-mono text-fg-muted cursor-help">
            <span
              className={cn("h-1.5 w-1.5 rounded-full", {
                "bg-positive": pythonServiceHealthy === true,
                "bg-negative": pythonServiceHealthy === false,
                "bg-warning": pythonServiceHealthy === null,
              })}
            />
            <span className="hidden md:inline">Intelligence:</span>
            <span>{pythonServiceHealthy ? "Live" : "Offline"}</span>
          </div>
        </SimpleTooltip>

        {/* Status Pill */}
        <StatusPill status={status} lastSuccessfulFetch={lastSuccessfulFetch} />

        {/* Refresh Interval Selector */}
        <div className="hidden lg:flex items-center gap-1 text-2xs font-mono text-fg-muted border border-border rounded px-1.5 py-0.5 bg-surface-2">
          <span>Auto:</span>
          {REFRESH_INTERVALS.map((min) => (
            <button
              key={min}
              type="button"
              onClick={() => setRefreshIntervalMinutes(min)}
              className={cn(
                "px-1 rounded transition-colors hover:text-fg",
                refreshIntervalMinutes === min && "bg-surface-1 text-brand font-bold shadow-xs"
              )}
            >
              {min >= 60 ? `${min / 60}h` : `${min}m`}
            </button>
          ))}
        </div>

        {/* Refresh Button */}
        <SimpleTooltip content="Fetch latest MoSPI observations">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadData(true)}
            disabled={refreshing}
            className="h-8 px-2 text-xs gap-1"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin text-brand")} />
            <span className="hidden sm:inline">{refreshing ? "Refreshing..." : "Refresh"}</span>
          </Button>
        </SimpleTooltip>

        {/* Research Assistant Shortcut */}
        {pathname !== "/research" && (
          <Link href="/research">
            <Button variant="primary" size="sm" className="h-8 gap-1.5 text-xs">
              <Bot className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ask AI</span>
            </Button>
          </Link>
        )}

        {/* Theme Toggle (Quick) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          className="p-1.5 rounded border border-border bg-surface-2 text-fg-muted hover:text-fg hover:bg-surface-3 transition-colors sm:hidden"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
