"use client";

import { useSettings } from "@/components/providers/settings-provider";
import { useTheme } from "@/components/theme-provider";
import { SimpleTooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  BarChart3,
  Bot,
  ChevronLeft,
  ChevronRight,
  Factory,
  LayoutDashboard,
  Lightbulb,
  LineChart,
  MapPin,
  Moon,
  Package,
  Settings,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sun,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "GDP Growth", href: "/indicators/gdp", icon: BarChart3 },
      { label: "CPI Inflation", href: "/indicators/cpi", icon: TrendingUp },
      { label: "WPI Inflation", href: "/indicators/wpi", icon: Package },
      { label: "IIP Production", href: "/indicators/iip", icon: Factory },
    ],
  },
  {
    title: "Analytics",
    items: [
      { label: "Trend Analysis", href: "/analysis", icon: LineChart },
      { label: "Forecasting", href: "/forecasting", icon: Sparkles },
      { label: "Anomalies", href: "/anomalies", icon: AlertTriangle },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { label: "State Intelligence", href: "/states", icon: MapPin },
      { label: "Risk & Sectors", href: "/risk", icon: ShieldAlert },
      { label: "Decision Insights", href: "/insights", icon: Lightbulb },
    ],
  },
  {
    title: "Tools",
    items: [
      { label: "Impact Simulator", href: "/simulator", icon: Sliders },
      { label: "Research Assistant", href: "/research", icon: Bot },
    ],
  },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useSettings();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-border bg-surface-1 transition-all duration-200 select-none z-30 sticky top-0 h-screen",
        sidebarCollapsed ? "w-16" : "w-60",
        className
      )}
      aria-label="Sidebar Navigation"
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-3.5 border-b border-border">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden focus:outline-none">
          {/* Logo Mark: India Tricolour */}
          <div className="flex items-center gap-0.5 shrink-0">
            <div className="w-1.5 h-5 bg-india-saffron rounded-full" />
            <div className="w-1.5 h-5 bg-slate-200 dark:bg-slate-700 rounded-full" />
            <div className="w-1.5 h-5 bg-india-green rounded-full" />
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold tracking-tight text-fg truncate">
                ArthaSense AI
              </span>
              <span className="text-2xs font-mono text-fg-subtle truncate">
                Economic Intelligence
              </span>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-1 rounded text-fg-muted hover:bg-surface-2 hover:text-fg focus:outline-none"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Nav Groups */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-0.5">
            {!sidebarCollapsed && (
              <p className="px-2.5 text-2xs font-mono font-medium uppercase tracking-wider text-fg-subtle mb-1">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              const navLink = (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors focus:outline-none",
                    isActive
                      ? "bg-brand/10 text-brand font-semibold border-l-2 border-brand"
                      : "text-fg-muted hover:bg-surface-2 hover:text-fg",
                    sidebarCollapsed && "justify-center px-0 py-2 border-l-0"
                  )}
                >
                  <Icon
                    className={cn("h-4 w-4 shrink-0", isActive ? "text-brand" : "text-fg-muted")}
                  />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );

              return sidebarCollapsed ? (
                <SimpleTooltip key={item.href} content={item.label}>
                  {navLink}
                </SimpleTooltip>
              ) : (
                navLink
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Preferences */}
      <div className="p-2 border-t border-border space-y-1">
        {sidebarCollapsed ? (
          <>
            <SimpleTooltip content="Settings">
              <Link
                href="/settings"
                className={cn(
                  "flex items-center justify-center p-2 rounded text-fg-muted hover:bg-surface-2 hover:text-fg",
                  pathname === "/settings" && "text-brand bg-brand/10"
                )}
              >
                <Settings className="h-4 w-4" />
              </Link>
            </SimpleTooltip>
            <SimpleTooltip content={theme === "dark" ? "Light theme" : "Dark theme"}>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center justify-center p-2 rounded text-fg-muted hover:bg-surface-2 hover:text-fg"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </SimpleTooltip>
          </>
        ) : (
          <>
            <Link
              href="/settings"
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs font-medium text-fg-muted hover:bg-surface-2 hover:text-fg",
                pathname === "/settings" && "text-brand bg-brand/10 font-semibold"
              )}
            >
              <Settings className="h-4 w-4" />
              <span>Preferences</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium text-fg-muted hover:bg-surface-2 hover:text-fg"
            >
              <span className="flex items-center gap-2.5">
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{theme === "dark" ? "Light Theme" : "Dark Theme"}</span>
              </span>
              <span className="text-2xs font-mono text-fg-subtle capitalize">{theme}</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
