"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Bot } from "lucide-react";
import { SUGGESTED_AI_QUESTIONS } from "./types";

interface InsightsTabProps {
  onNavigateToResearch?: (question: string) => void;
}

export function InsightsTab({ onNavigateToResearch }: InsightsTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded border border-border bg-surface-1 p-5 shadow-sm space-y-1.5">
        <h2 className="text-sm font-bold text-fg">Evidence-Based AI Economic Decision Insights</h2>
        <p className="text-xs text-fg-muted leading-relaxed">
          Select any policy inquiry below to receive an authoritative, citation-backed briefing
          synthesizing latest observations, forecasts, and statistical anomalies through the
          Research Assistant.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SUGGESTED_AI_QUESTIONS.map((q, idx) => (
          <div
            key={q.title}
            className="rounded border border-border bg-surface-1 p-4 shadow-sm hover:border-brand/40 transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-2xs font-mono font-semibold px-2 py-0.5 rounded bg-brand/10 text-brand uppercase border border-brand/20">
                  {q.badge}
                </span>
                <span className="text-2xs font-mono text-fg-subtle">Inquiry #{idx + 1}</span>
              </div>
              <h3 className="text-sm font-semibold text-fg">{q.title}</h3>
              <p className="text-xs text-fg-muted leading-relaxed">{q.description}</p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateToResearch?.(q.query)}
              className="w-full justify-between text-xs hover:border-brand hover:text-brand"
            >
              <span className="flex items-center gap-1.5">
                <Bot className="h-3.5 w-3.5 text-brand" />
                <span>Ask AI Research Assistant</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
