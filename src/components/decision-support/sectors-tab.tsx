"use client";

import { SeverityBadge } from "@/components/data/severity-badge";
import type { SectorRisk, SectorRiskResponse } from "@/lib/types";

interface SectorsTabProps {
  sectorRisks: SectorRiskResponse | null;
}

export function SectorsTab({ sectorRisks }: SectorsTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded border border-border bg-surface-1 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-fg">
          Sector-Level Economic Risk & Resilience Matrix
        </h2>
        <p className="text-xs text-fg-muted mt-1">
          Evaluation of key productive sectors across available official datasets. Sectors lacking
          direct statistical series are marked explicitly to preserve data integrity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sectorRisks?.sectors.map((sec: SectorRisk) => (
          <div
            key={sec.sector}
            className="rounded border border-border bg-surface-1 p-4 shadow-sm flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-fg">{sec.sector}</h3>
                <SeverityBadge severity={sec.risk_severity} />
              </div>

              <p className="text-xs text-fg-muted leading-relaxed">{sec.explanation}</p>

              <div className="space-y-1 pt-1">
                <span className="text-2xs font-mono font-semibold text-fg-subtle uppercase">
                  Supporting Indicators:
                </span>
                <div className="flex flex-wrap gap-1">
                  {sec.supporting_indicators.map((ind) => (
                    <span
                      key={ind}
                      className="text-2xs font-mono px-1.5 py-0.5 rounded bg-surface-2 text-fg-muted border border-border"
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <span className="text-2xs font-mono font-semibold text-fg-subtle uppercase">
                  Identified Vulnerabilities:
                </span>
                <ul className="text-xs text-fg-muted list-disc list-inside space-y-0.5">
                  {sec.identified_risks.map((r) => (
                    <li key={`${sec.sector}-${r}`} className="text-2xs">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-border text-2xs font-mono text-fg-subtle flex justify-between">
              <span>Source: {sec.data_sources.join(", ")}</span>
              <span>{sec.observation_period || "Latest Period"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
