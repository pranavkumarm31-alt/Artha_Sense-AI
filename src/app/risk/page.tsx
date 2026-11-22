"use client";

import { DecisionSupportDashboard } from "@/components/decision-support-dashboard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function RiskPage() {
  const [activeTab, setActiveTab] = useState<"risks" | "sectors">("risks");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h1 className="text-base font-bold text-fg tracking-tight">
            Sector & Macroeconomic Risk Intelligence
          </h1>
          <p className="text-xs text-fg-muted mt-0.5">
            Automated statutory breach monitoring, sector vulnerability ratings, and empirical risk
            transmission
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as "risks" | "sectors")}>
          <TabsList>
            <TabsTrigger value="risks">Empirical Risk Signals</TabsTrigger>
            <TabsTrigger value="sectors">Sector Resilience Matrix</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <DecisionSupportDashboard initialSubTab={activeTab} />
    </div>
  );
}
