"use client";

import { SeverityBadge } from "@/components/data/severity-badge";
import type { EconomicRiskIntelligenceResponse, EconomicRiskItem, RiskSeverity } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface RisksTabProps {
  risksData: EconomicRiskIntelligenceResponse | null;
}

export function RisksTab({ risksData }: RisksTabProps) {
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<string>("all");

  const filteredRisks = (risksData?.risks ?? []).filter(
    (r) =>
      selectedRiskFilter === "all" || r.severity.toLowerCase() === selectedRiskFilter.toLowerCase()
  );

  return (
    <div className="space-y-6">
      {/* Risk Summary Header */}
      <div className="rounded border border-border bg-surface-1 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-fg">Automated Economic Risk Intelligence</h2>
              <span className="px-2 py-0.5 rounded-sm text-2xs font-mono font-bold bg-negative/10 text-negative border border-negative/20 tabular-nums">
                {risksData?.total_detected || 0} Signals Detected
              </span>
            </div>
            <p className="text-xs text-fg-muted mt-1">
              Evaluated against statutory policy boundaries (RBI 4% ± 2%), industrial output
              contraction thresholds, and detected statistical anomalies.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-mono">
            {["all", "high", "medium", "low"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedRiskFilter(f)}
                className={cn(
                  "px-2.5 py-1 rounded text-xs font-medium capitalize transition-colors border",
                  selectedRiskFilter === f
                    ? "bg-brand text-slate-950 font-bold border-brand"
                    : "bg-surface-2 text-fg-muted border-border hover:bg-surface-3 hover:text-fg"
                )}
              >
                {f === "all" ? "All Risks" : `${f} Severity`}
              </button>
            ))}
          </div>
        </div>

        {/* Tally Stats */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="p-3 rounded border border-negative/20 bg-negative/5">
            <div className="text-2xs font-mono font-bold text-negative uppercase">
              High Severity
            </div>
            <div className="text-2xl font-bold text-negative tabular-nums mt-0.5">
              {risksData?.high_severity_count || 0}
            </div>
          </div>
          <div className="p-3 rounded border border-warning/20 bg-warning/5">
            <div className="text-2xs font-mono font-bold text-warning uppercase">
              Medium Severity
            </div>
            <div className="text-2xl font-bold text-warning tabular-nums mt-0.5">
              {risksData?.medium_severity_count || 0}
            </div>
          </div>
          <div className="p-3 rounded border border-positive/20 bg-positive/5">
            <div className="text-2xs font-mono font-bold text-positive uppercase">Low Severity</div>
            <div className="text-2xl font-bold text-positive tabular-nums mt-0.5">
              {risksData?.low_severity_count || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Risk Items Feed */}
      <div className="space-y-3">
        {filteredRisks.map((risk: EconomicRiskItem) => (
          <div
            key={risk.id}
            className="rounded border border-border bg-surface-1 p-4 shadow-sm hover:border-border-strong transition-colors space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SeverityBadge severity={risk.severity} />
                <h3 className="text-sm font-semibold text-fg">{risk.title}</h3>
              </div>
              <span className="text-2xs font-mono text-fg-subtle tabular-nums">
                Detected: {risk.date_detected}
              </span>
            </div>

            <p className="text-xs text-fg-muted leading-relaxed">{risk.explanation}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 text-2xs font-mono border-t border-border text-fg-subtle">
              <div>
                <span className="font-semibold text-fg">Indicator: </span>
                {risk.indicator_involved}
              </div>
              <div>
                <span className="font-semibold text-fg">Observation: </span>
                {risk.supporting_observation}
              </div>
              <div>
                <span className="font-semibold text-fg">Method: </span>
                {risk.detection_methodology}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
