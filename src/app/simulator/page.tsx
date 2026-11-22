"use client";

import { DecisionSupportDashboard } from "@/components/decision-support-dashboard";

export default function SimulatorPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-3">
        <h1 className="text-base font-bold text-fg tracking-tight">
          Macroeconomic Impact Simulator & Scenario Builder
        </h1>
        <p className="text-xs text-fg-muted mt-0.5">
          Stress-test policy shocks, evaluate cross-indicator co-movement, and save multi-horizon
          scenarios
        </p>
      </div>

      <DecisionSupportDashboard initialSubTab="simulator" />
    </div>
  );
}
