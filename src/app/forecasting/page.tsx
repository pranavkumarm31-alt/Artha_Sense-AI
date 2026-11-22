"use client";

import { DecisionSupportDashboard } from "@/components/decision-support-dashboard";
import { ForecastDashboard } from "@/components/forecast-dashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function ForecastingPage() {
  const [activeTab, setActiveTab] = useState<"forecasting" | "predictive">("forecasting");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <h1 className="text-base font-bold text-fg tracking-tight">
            AI Macroeconomic Forecasting Suite
          </h1>
          <p className="text-xs text-fg-muted mt-0.5">
            Statistical and machine learning projections (Naive, ARIMA, SARIMA, Random Forest,
            XGBoost)
          </p>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as "forecasting" | "predictive")}
        >
          <TabsList>
            <TabsTrigger value="forecasting">Model Forecasts</TabsTrigger>
            <TabsTrigger value="predictive">Predictive Horizons</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {activeTab === "forecasting" ? (
        <ForecastDashboard />
      ) : (
        <DecisionSupportDashboard initialSubTab="predictive" />
      )}
    </div>
  );
}
