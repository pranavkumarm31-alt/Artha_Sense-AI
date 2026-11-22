"use client";

import { Button } from "@/components/ui/button";
import type {
  EconomicIntelligenceOverviewResponse,
  EconomicRiskIntelligenceResponse,
  PredictiveEconomicAnalysisResponse,
  ScenarioAssumptions,
  ScenarioComparisonResponse,
  ScenarioResponse,
  SectorRiskResponse,
  SensitivityResult,
  SimulationResponse,
  StateComparisonResult,
  StateForecastResponse,
  StateSummary,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_ASSUMPTIONS,
  type DecisionSubTab,
  InsightsTab,
  OverviewTab,
  PredictiveTab,
  RisksTab,
  SectorsTab,
  SimulatorTab,
  StatesTab,
  TrendsTab,
} from "./decision-support";

interface DecisionSupportDashboardProps {
  onNavigateToResearch?: (question: string) => void;
  initialSubTab?: DecisionSubTab;
}

const SUB_TABS: Array<{ id: DecisionSubTab; label: string }> = [
  { id: "overview", label: "Executive Overview" },
  { id: "trends", label: "Trajectory & Trends" },
  { id: "risks", label: "Risk Signals" },
  { id: "predictive", label: "Predictive Horizons" },
  { id: "sectors", label: "Sector Resilience" },
  { id: "states", label: "State Intelligence" },
  { id: "insights", label: "Decision Insights" },
  { id: "simulator", label: "Scenario Simulator" },
];

export function DecisionSupportDashboard({
  onNavigateToResearch,
  initialSubTab = "overview",
}: DecisionSupportDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<DecisionSubTab>(initialSubTab);

  // 1. Overview State
  const [overview, setOverview] = useState<EconomicIntelligenceOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  // 2. Risk Intelligence State
  const [risksData, setRisksData] = useState<EconomicRiskIntelligenceResponse | null>(null);

  // 3. Predictive Analysis State
  const [predictiveData, setPredictiveData] = useState<PredictiveEconomicAnalysisResponse | null>(
    null
  );

  // 4. Sector Intelligence State
  const [sectorRisks, setSectorRisks] = useState<SectorRiskResponse | null>(null);

  // 5. State Intelligence State
  const [availableStates, setAvailableStates] = useState<StateSummary[]>([]);
  const [selectedStateCode, setSelectedStateCode] = useState<string>("MH");
  const [selectedStateIndicator, setSelectedStateIndicator] = useState<string>("gsdp_growth");
  const [selectedStateHorizon, setSelectedStateHorizon] = useState<number>(3);
  const [selectedStateModel, setSelectedStateModel] = useState<string>("auto");
  const [stateForecast, setStateForecast] = useState<StateForecastResponse | null>(null);
  const [loadingStateForecast, setLoadingStateForecast] = useState<boolean>(false);
  const [stateForecastError, setStateForecastError] = useState<string | null>(null);
  const [stateViewMode, setStateViewMode] = useState<"forecast" | "compare">("forecast");
  const [stateComparison, setStateComparison] = useState<StateComparisonResult | null>(null);
  const [loadingStateComp, setLoadingStateComp] = useState<boolean>(false);
  const [comparisonIndicator, setComparisonIndicator] = useState<string>("gsdp_growth");

  // 6. Simulator State
  const [assumptions, setAssumptions] = useState<ScenarioAssumptions>(DEFAULT_ASSUMPTIONS);
  const [simulation, setSimulation] = useState<SimulationResponse | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [sensIndicator, setSensIndicator] = useState<string>("gdp_real_growth");
  const [sensChange, setSensChange] = useState<number>(1.0);
  const [sensitivity, setSensitivity] = useState<SensitivityResult | null>(null);
  const [loadingSens, setLoadingSens] = useState(false);
  const [savedScenarios, setSavedScenarios] = useState<ScenarioResponse[]>([]);
  const [selectedScenarioIds, setSelectedScenarioIds] = useState<string[]>([]);
  const [comparisonResult, setComparisonResult] = useState<ScenarioComparisonResponse | null>(null);
  const [comparing, setComparing] = useState(false);

  // Fetch functions
  const fetchOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const res = await fetch("/api/decisions/overview");
      const data = await res.json();
      if (res.ok) setOverview(data);
    } catch {
      // Ignored
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const fetchRisks = useCallback(async () => {
    try {
      const res = await fetch("/api/decisions/risks");
      const data = await res.json();
      if (res.ok) setRisksData(data);
    } catch {
      // Ignored
    }
  }, []);

  const fetchPredictive = useCallback(async () => {
    try {
      const res = await fetch("/api/decisions/predictive");
      const data = await res.json();
      if (res.ok) setPredictiveData(data);
    } catch {
      // Ignored
    }
  }, []);

  const fetchSectorRisks = useCallback(async () => {
    try {
      const res = await fetch("/api/decisions/sectors");
      const data = await res.json();
      if (res.ok) setSectorRisks(data);
    } catch {
      // Ignored
    }
  }, []);

  const fetchAvailableStates = useCallback(async () => {
    try {
      const res = await fetch("/api/decisions/states");
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setAvailableStates(data);
      }
    } catch {
      // Ignored
    }
  }, []);

  const fetchStateForecast = useCallback(
    async (state: string, indicator: string, horizon: number, model: string) => {
      setLoadingStateForecast(true);
      setStateForecastError(null);
      try {
        const res = await fetch(
          `/api/decisions/states?view=forecast&state=${encodeURIComponent(state)}&indicator=${encodeURIComponent(indicator)}&horizon=${horizon}&model=${encodeURIComponent(model)}`
        );
        const data = await res.json();
        if (res.ok) setStateForecast(data);
      } catch (err) {
        setStateForecastError(err instanceof Error ? err.message : "State forecast error");
      } finally {
        setLoadingStateForecast(false);
      }
    },
    []
  );

  const fetchStateComparison = useCallback(async (code: string) => {
    setLoadingStateComp(true);
    try {
      const res = await fetch("/api/decisions/states", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          states: ["Maharashtra", "Tamil Nadu", "Uttar Pradesh", "Karnataka", "Gujarat"],
          indicator_code: code,
        }),
      });
      const data = await res.json();
      if (res.ok) setStateComparison(data);
    } catch {
      // Ignored
    } finally {
      setLoadingStateComp(false);
    }
  }, []);

  const runSimulation = useCallback(async (currentAssumptions: ScenarioAssumptions) => {
    setSimulating(true);
    try {
      const res = await fetch("/api/decisions/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assumptions: currentAssumptions }),
      });
      const data = await res.json();
      if (res.ok) setSimulation(data);
    } catch {
      // Ignored
    } finally {
      setSimulating(false);
    }
  }, []);

  const runSensitivity = useCallback(async (code: string, change: number) => {
    setLoadingSens(true);
    try {
      const res = await fetch("/api/decisions/sensitivity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ indicator_code: code, change_amount: change }),
      });
      const data = await res.json();
      if (res.ok) setSensitivity(data);
    } catch {
      // Ignored
    } finally {
      setLoadingSens(false);
    }
  }, []);

  const fetchScenarios = useCallback(async () => {
    try {
      const res = await fetch("/api/decisions/scenarios");
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setSavedScenarios(data);
      }
    } catch {
      // Ignored
    }
  }, []);

  const handleCompareScenarios = async () => {
    if (selectedScenarioIds.length < 2) return;
    setComparing(true);
    try {
      const res = await fetch("/api/decisions/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario_ids: selectedScenarioIds }),
      });
      const data = await res.json();
      if (res.ok) setComparisonResult(data);
    } catch {
      // Ignored
    } finally {
      setComparing(false);
    }
  };

  useEffect(() => {
    fetchOverview();
    fetchRisks();
    fetchPredictive();
    fetchSectorRisks();
    fetchAvailableStates();
    fetchStateForecast(
      selectedStateCode,
      selectedStateIndicator,
      selectedStateHorizon,
      selectedStateModel
    );
    fetchStateComparison(comparisonIndicator);
    runSimulation(DEFAULT_ASSUMPTIONS);
    runSensitivity("gdp_real_growth", 1.0);
    fetchScenarios();
  }, [
    fetchOverview,
    fetchRisks,
    fetchPredictive,
    fetchSectorRisks,
    fetchAvailableStates,
    fetchStateForecast,
    fetchStateComparison,
    runSimulation,
    runSensitivity,
    fetchScenarios,
    selectedStateCode,
    selectedStateIndicator,
    selectedStateHorizon,
    selectedStateModel,
    comparisonIndicator,
  ]);

  return (
    <div className="space-y-6">
      {/* Subtab Navigation Pills */}
      <div className="flex items-center justify-between border-b border-border pb-3 flex-wrap gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {SUB_TABS.map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={cn(
                  "px-3 py-1.5 rounded text-xs font-medium transition-colors border whitespace-nowrap",
                  isActive
                    ? "bg-brand text-slate-950 font-semibold border-brand shadow-xs"
                    : "bg-surface-1 text-fg-muted border-border hover:bg-surface-2 hover:text-fg"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            fetchOverview();
            fetchRisks();
            fetchPredictive();
            fetchSectorRisks();
          }}
          disabled={loadingOverview}
          className="text-xs h-8 gap-1.5"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loadingOverview && "animate-spin text-brand")} />
          <span>Refresh Intelligence</span>
        </Button>
      </div>

      {/* Subtab Content */}
      {activeSubTab === "overview" && (
        <OverviewTab overview={overview} onNavigateToResearch={onNavigateToResearch} />
      )}
      {activeSubTab === "trends" && <TrendsTab overview={overview} />}
      {activeSubTab === "risks" && <RisksTab risksData={risksData} />}
      {activeSubTab === "predictive" && <PredictiveTab predictiveData={predictiveData} />}
      {activeSubTab === "sectors" && <SectorsTab sectorRisks={sectorRisks} />}
      {activeSubTab === "states" && (
        <StatesTab
          availableStates={availableStates}
          selectedStateCode={selectedStateCode}
          onSelectStateCode={(code) => {
            setSelectedStateCode(code);
            fetchStateForecast(
              code,
              selectedStateIndicator,
              selectedStateHorizon,
              selectedStateModel
            );
          }}
          selectedStateIndicator={selectedStateIndicator}
          onSelectStateIndicator={(ind) => {
            setSelectedStateIndicator(ind);
            fetchStateForecast(selectedStateCode, ind, selectedStateHorizon, selectedStateModel);
          }}
          selectedStateHorizon={selectedStateHorizon}
          onSelectStateHorizon={(h) => {
            setSelectedStateHorizon(h);
            fetchStateForecast(selectedStateCode, selectedStateIndicator, h, selectedStateModel);
          }}
          selectedStateModel={selectedStateModel}
          onSelectStateModel={(m) => {
            setSelectedStateModel(m);
            fetchStateForecast(selectedStateCode, selectedStateIndicator, selectedStateHorizon, m);
          }}
          stateForecast={stateForecast}
          loadingStateForecast={loadingStateForecast}
          stateForecastError={stateForecastError}
          onRefreshStateForecast={() =>
            fetchStateForecast(
              selectedStateCode,
              selectedStateIndicator,
              selectedStateHorizon,
              selectedStateModel
            )
          }
          stateViewMode={stateViewMode}
          onSetStateViewMode={setStateViewMode}
          stateComparison={stateComparison}
          loadingStateComp={loadingStateComp}
          comparisonIndicator={comparisonIndicator}
          onSelectComparisonIndicator={(ind) => {
            setComparisonIndicator(ind);
            fetchStateComparison(ind);
          }}
        />
      )}
      {activeSubTab === "insights" && <InsightsTab onNavigateToResearch={onNavigateToResearch} />}
      {activeSubTab === "simulator" && (
        <SimulatorTab
          assumptions={assumptions}
          onSetAssumptions={setAssumptions}
          simulation={simulation}
          simulating={simulating}
          onRunSimulation={runSimulation}
          sensIndicator={sensIndicator}
          onSetSensIndicator={setSensIndicator}
          sensChange={sensChange}
          onSetSensChange={setSensChange}
          sensitivity={sensitivity}
          loadingSens={loadingSens}
          onRunSensitivity={runSensitivity}
          savedScenarios={savedScenarios}
          onSetSavedScenarios={setSavedScenarios}
          selectedScenarioIds={selectedScenarioIds}
          onSetSelectedScenarioIds={setSelectedScenarioIds}
          comparisonResult={comparisonResult}
          comparing={comparing}
          onCompareScenarios={handleCompareScenarios}
        />
      )}
    </div>
  );
}
