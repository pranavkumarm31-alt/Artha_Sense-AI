"use client";

import { AnomalyDashboard } from "@/components/anomaly-dashboard";

export default function AnomaliesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-3">
        <h1 className="text-base font-bold text-fg tracking-tight">
          Economic Anomaly Detection Engine
        </h1>
        <p className="text-xs text-fg-muted mt-0.5">
          Statistical outlier detection across Z-score, rolling Z-score, Isolation Forest, and
          Seasonal Residual decomposition
        </p>
      </div>

      <AnomalyDashboard />
    </div>
  );
}
