"use client";

import { DecisionSupportDashboard } from "@/components/decision-support-dashboard";
import { EconomicAnalysisDashboard } from "@/components/economic-analysis-dashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function AnalysisPage() {
  const [activeTab, setActiveTab] = useState<"analysis" | "trends">("analysis");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h1 className="text-base font-bold text-fg tracking-tight">
            Economic Trend Analysis & Co-Movement
          </h1>
          <p className="text-xs text-fg-muted mt-0.5">
            Statistical growth decomposition, rolling volatility, correlation matrix, and trajectory
            indicators
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as "analysis" | "trends")}>
          <TabsList>
            <TabsTrigger value="analysis">Statistical Analysis</TabsTrigger>
            <TabsTrigger value="trends">Multi-Quarter Trajectory</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {activeTab === "analysis" ? (
        <EconomicAnalysisDashboard />
      ) : (
        <DecisionSupportDashboard initialSubTab="trends" />
      )}
    </div>
  );
}
