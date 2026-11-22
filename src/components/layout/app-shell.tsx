"use client";

import { cn } from "@/lib/utils";
import { BarChart3, Bot, LayoutDashboard, LineChart, Sliders } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

const MOBILE_NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Indicators", href: "/indicators/gdp", icon: BarChart3 },
  { label: "Analytics", href: "/analysis", icon: LineChart },
  { label: "Simulator", href: "/simulator", icon: Sliders },
  { label: "Research", href: "/research", icon: Bot },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-bg text-fg">
      {/* Skip to Content for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand focus:text-slate-950 focus:rounded font-semibold"
      >
        Skip to main content
      </a>

      {/* Desktop/Tablet Sidebar */}
      <Sidebar />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <TopBar />

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (<768px) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-border bg-surface-1/95 backdrop-blur-sm md:hidden"
        aria-label="Mobile Navigation"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full py-1 text-2xs transition-colors",
                isActive ? "text-brand font-semibold" : "text-fg-muted hover:text-fg"
              )}
            >
              <Icon className={cn("h-4 w-4 mb-0.5", isActive ? "text-brand" : "text-fg-muted")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
