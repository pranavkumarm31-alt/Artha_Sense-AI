"use client";

import {
  REFRESH_INTERVALS,
  useIndicatorData,
} from "@/components/providers/indicator-data-provider";
import { type Density, useSettings } from "@/components/providers/settings-provider";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import { Moon, RefreshCw, Sliders, Sun, Zap } from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const {
    density,
    setDensity,
    reducedMotion,
    setReducedMotion,
    sidebarCollapsed,
    setSidebarCollapsed,
  } = useSettings();
  const { refreshIntervalMinutes, setRefreshIntervalMinutes } = useIndicatorData();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-border pb-3">
        <h1 className="text-base font-bold text-fg tracking-tight">Client-Side Preferences</h1>
        <p className="text-xs text-fg-muted mt-0.5">
          Local user preferences stored in your browser session. No personal profile data or
          server-side telemetry is collected.
        </p>
      </div>

      <div className="rounded border border-border bg-surface-1 divide-y divide-border shadow-sm">
        {/* 1. Theme Selection */}
        <div className="p-5 flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-fg">Interface Theme</h3>
            <p className="text-xs text-fg-muted">
              Choose between institutional dark or high-clarity light theme
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded bg-surface-2 border border-border">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors",
                theme === "light"
                  ? "bg-surface-1 text-brand font-bold shadow-xs"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors",
                theme === "dark"
                  ? "bg-surface-1 text-brand font-bold shadow-xs"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* 2. Display Density */}
        <div className="p-5 flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-fg">Display Density</h3>
            <p className="text-xs text-fg-muted">
              Compact mode optimizes space for professional financial trading views
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded bg-surface-2 border border-border">
            <button
              type="button"
              onClick={() => setDensity("comfortable")}
              className={cn(
                "px-3 py-1 rounded text-xs font-medium transition-colors",
                density === "comfortable"
                  ? "bg-surface-1 text-brand font-bold shadow-xs"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              Comfortable
            </button>
            <button
              type="button"
              onClick={() => setDensity("compact")}
              className={cn(
                "px-3 py-1 rounded text-xs font-medium transition-colors",
                density === "compact"
                  ? "bg-surface-1 text-brand font-bold shadow-xs"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              Compact
            </button>
          </div>
        </div>

        {/* 3. Auto-Refresh Frequency */}
        <div className="p-5 flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-fg">MoSPI Auto-Refresh Cadence</h3>
            <p className="text-xs text-fg-muted">
              Background interval for querying updated official macroeconomic releases
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded bg-surface-2 border border-border text-xs font-mono">
            {REFRESH_INTERVALS.map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => setRefreshIntervalMinutes(min)}
                className={cn(
                  "px-2.5 py-1 rounded transition-colors",
                  refreshIntervalMinutes === min
                    ? "bg-surface-1 text-brand font-bold shadow-xs"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {min >= 60 ? `${min / 60} Hour${min > 60 ? "s" : ""}` : `${min} Min`}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Reduced Motion */}
        <div className="p-5 flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-fg">Reduced Motion</h3>
            <p className="text-xs text-fg-muted">
              Disable chart animations and transitions for improved accessibility
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReducedMotion(!reducedMotion)}
            className={cn(
              "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand",
              reducedMotion ? "bg-brand" : "bg-surface-3"
            )}
            role="switch"
            aria-checked={reducedMotion}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out",
                reducedMotion ? "translate-x-4" : "translate-x-0"
              )}
            />
          </button>
        </div>

        {/* 5. Sidebar Default State */}
        <div className="p-5 flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-fg">Collapse Sidebar by Default</h3>
            <p className="text-xs text-fg-muted">
              Display icon-only sidebar to maximize chart viewport width
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn(
              "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand",
              sidebarCollapsed ? "bg-brand" : "bg-surface-3"
            )}
            role="switch"
            aria-checked={sidebarCollapsed}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out",
                sidebarCollapsed ? "translate-x-4" : "translate-x-0"
              )}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
