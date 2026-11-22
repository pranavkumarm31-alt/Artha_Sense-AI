"use client";

import { DecisionSupportDashboard } from "@/components/decision-support-dashboard";

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-3">
        <h1 className="text-base font-bold text-fg tracking-tight">
          AI Decision Insights & Policy Briefings
        </h1>
        <p className="text-xs text-fg-muted mt-0.5">
          Cross-indicator macroeconomic synthesis, policy stress evaluations, and executive guidance
          grounded in official data
        </p>
      </div>

      <DecisionSupportDashboard initialSubTab="insights" />
    </div>
  );
}
