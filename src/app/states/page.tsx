"use client";

import { DecisionSupportDashboard } from "@/components/decision-support-dashboard";

export default function StatesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-3">
        <h1 className="text-base font-bold text-fg tracking-tight">
          State-Level Economic Intelligence
        </h1>
        <p className="text-xs text-fg-muted mt-0.5">
          GSDP trajectories, econometric predictions, and comparative analysis across key Indian
          state economies (GJ, KA, MH, TN, UP)
        </p>
      </div>

      <DecisionSupportDashboard initialSubTab="states" />
    </div>
  );
}
