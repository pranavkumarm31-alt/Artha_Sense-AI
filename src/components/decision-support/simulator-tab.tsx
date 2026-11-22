"use client";

import { ChartCard } from "@/components/data/chart-card";
import { Button } from "@/components/ui/button";
import { useChartTheme } from "@/components/ui/chart-tooltip";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import type {
  ScenarioAssumptions,
  ScenarioComparisonResponse,
  ScenarioResponse,
  ScenarioType,
  SensitivityResult,
  SimulationResponse,
} from "@/lib/types";
import { cn, formatIndianNumber, formatPercent } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Sliders, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { DEFAULT_ASSUMPTIONS, PRESETS } from "./types";

interface SimulatorTabProps {
  assumptions: ScenarioAssumptions;
  onSetAssumptions: (assumptions: ScenarioAssumptions) => void;
  simulation: SimulationResponse | null;
  simulating: boolean;
  onRunSimulation: (assumptions: ScenarioAssumptions) => void;
  sensIndicator: string;
  onSetSensIndicator: (ind: string) => void;
  sensChange: number;
  onSetSensChange: (change: number) => void;
  sensitivity: SensitivityResult | null;
  loadingSens: boolean;
  onRunSensitivity: (ind: string, change: number) => void;
  savedScenarios: ScenarioResponse[];
  onSetSavedScenarios: React.Dispatch<React.SetStateAction<ScenarioResponse[]>>;
  selectedScenarioIds: string[];
  onSetSelectedScenarioIds: (ids: string[]) => void;
  comparisonResult: ScenarioComparisonResponse | null;
  comparing: boolean;
  onCompareScenarios: () => void;
}

export function SimulatorTab({
  assumptions,
  onSetAssumptions,
  simulation,
  simulating,
  onRunSimulation,
  sensIndicator,
  onSetSensIndicator,
  sensChange,
  onSetSensChange,
  sensitivity,
  loadingSens,
  onRunSensitivity,
  savedScenarios,
  onSetSavedScenarios,
  selectedScenarioIds,
  onSetSelectedScenarioIds,
  comparisonResult,
  comparing,
  onCompareScenarios,
}: SimulatorTabProps) {
  const { grid, axis, tick, tooltipStyle } = useChartTheme();

  // Local Form State
  const [scenarioName, setScenarioName] = useState("");
  const [scenarioType, setScenarioType] = useState<ScenarioType>("optimistic");
  const [scenarioDescription, setScenarioDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSliderChange = (key: keyof ScenarioAssumptions, val: number) => {
    const next = { ...assumptions, [key]: val };
    onSetAssumptions(next);
    onRunSimulation(next);
  };

  const handleSaveScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenarioName.trim()) {
      toast.error("Please enter a scenario name.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/decisions/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: scenarioName.trim(),
          scenario_type: scenarioType,
          assumptions,
          description: scenarioDescription.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onSetSavedScenarios((prev) => [data, ...prev]);
        setScenarioName("");
        setScenarioDescription("");
        toast.success(`Scenario "${data.name}" saved successfully.`);
      } else {
        toast.error(data.error || "Failed to save scenario.");
      }
    } catch {
      toast.error("Network error saving scenario.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteScenario = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/decisions/scenarios/${deleteId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onSetSavedScenarios((prev) => prev.filter((s) => s.id !== deleteId));
        toast.success("Scenario deleted.");
      } else {
        toast.error("Failed to delete scenario.");
      }
    } catch {
      toast.error("Error deleting scenario.");
    } finally {
      setDeleteId(null);
    }
  };

  const impactChartData =
    simulation?.impacts.map((imp) => ({
      name: imp.indicator_name,
      Baseline: imp.baseline_value,
      Scenario: imp.adjusted_value,
    })) ?? [];

  return (
    <div className="space-y-6">
      {/* Prominent Hypothetical Notice */}
      <div className="rounded border border-warning/30 bg-surface-1 p-4 text-xs space-y-1 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-warning">
          <AlertTriangle className="h-4 w-4" />
          <span>Hypothetical Simulation Module</span>
        </div>
        <p className="text-fg-muted leading-relaxed">
          This simulator is designed for policy stress-testing, sensitivity calibration, and what-if
          scenario exploration. Results generated are{" "}
          <strong>purely hypothetical model simulations</strong> and do NOT represent actual
          economic observations or official forecasts.
        </p>
      </div>

      {/* Simulator Two-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Pane: Parameter Sliders */}
        <div className="lg:col-span-5 rounded border border-border bg-surface-1 p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-fg flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-brand" />
              <span>Scenario Parameters</span>
            </h3>

            {/* Presets */}
            <div className="flex items-center gap-1">
              {(["baseline", "optimistic", "pessimistic"] as ScenarioType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    const p = PRESETS[t];
                    onSetAssumptions(p);
                    onRunSimulation(p);
                    toast.info(`Applied ${t} assumption preset.`);
                  }}
                  className="px-2 py-0.5 text-2xs font-mono font-medium rounded bg-surface-2 border border-border text-fg-muted hover:text-fg hover:bg-surface-3 capitalize"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Slider Inputs */}
          <div className="space-y-4">
            {[
              {
                key: "gdp_growth_change" as const,
                label: "GDP Growth Δ (% pts)",
                min: -5,
                max: 5,
                step: 0.1,
              },
              {
                key: "cpi_inflation_change" as const,
                label: "CPI Inflation Δ (% pts)",
                min: -5,
                max: 5,
                step: 0.1,
              },
              {
                key: "wpi_inflation_change" as const,
                label: "WPI Inflation Δ (% pts)",
                min: -5,
                max: 5,
                step: 0.1,
              },
              {
                key: "iip_growth_change" as const,
                label: "IIP Growth Δ (% pts)",
                min: -5,
                max: 5,
                step: 0.1,
              },
              {
                key: "interest_rate_change" as const,
                label: "RBI Repo Rate Δ (% pts)",
                min: -2,
                max: 2,
                step: 0.25,
              },
            ].map(({ key, label, min, max, step }) => {
              const val = assumptions[key] ?? 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-fg">{label}</span>
                    <span
                      className={cn(
                        "font-mono font-bold tabular-nums",
                        val > 0 ? "text-positive" : val < 0 ? "text-negative" : "text-fg-muted"
                      )}
                    >
                      {val > 0 ? `+${val.toFixed(2)}` : val.toFixed(2)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={val}
                    onChange={(e) => handleSliderChange(key, Number.parseFloat(e.target.value))}
                    className="w-full accent-brand cursor-pointer"
                  />
                  <div className="flex justify-between text-2xs font-mono text-fg-subtle">
                    <span>{min}%</span>
                    <span>0%</span>
                    <span>+{max}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Save Scenario Form */}
          <form onSubmit={handleSaveScenario} className="pt-4 border-t border-border space-y-3">
            <h4 className="text-xs font-semibold text-fg">Save Scenario Configuration</h4>
            <div className="space-y-2">
              <Input
                placeholder="Scenario name (e.g. FY27 Supply Shock)"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                className="h-8 text-xs"
              />
              <Input
                placeholder="Description / assumptions (optional)"
                value={scenarioDescription}
                onChange={(e) => setScenarioDescription(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              loading={saving}
              className="w-full text-xs"
            >
              Save Scenario
            </Button>
          </form>
        </div>

        {/* Right Pane: Simulated Impacts & Sensitivity */}
        <div className="lg:col-span-7 space-y-6">
          {/* Baseline vs Scenario Chart */}
          <ChartCard
            title="Simulated Macroeconomic Impacts (Baseline vs Scenario)"
            subtitle="Estimated co-movement across GDP, CPI, WPI, and IIP based on empirical transmission elasticity"
            sourceFooter="ArthaSense Macro-Econometric Simulation Engine"
          >
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={impactChartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
                  <XAxis dataKey="name" stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
                  <YAxis stroke={axis} tick={{ fill: tick, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <Bar dataKey="Baseline" fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Scenario" fill="#ff9933" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Delta KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(simulation?.impacts ?? []).map((imp) => {
              const delta = (imp.adjusted_value ?? 0) - (imp.baseline_value ?? 0);
              return (
                <div
                  key={imp.indicator_code}
                  className="p-3 rounded border border-border bg-surface-1 shadow-sm"
                >
                  <span className="text-2xs font-semibold text-fg-muted block truncate">
                    {imp.indicator_name}
                  </span>
                  <div className="my-1 text-lg font-bold text-fg tabular-nums">
                    {formatIndianNumber(imp.adjusted_value, 2)}%
                  </div>
                  <div
                    className={cn(
                      "text-2xs font-mono font-medium tabular-nums",
                      delta > 0 ? "text-positive" : delta < 0 ? "text-negative" : "text-fg-muted"
                    )}
                  >
                    Δ {delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)} pp
                  </div>
                </div>
              );
            })}
          </div>

          {/* Saved Scenarios List */}
          {savedScenarios.length > 0 && (
            <div className="rounded border border-border bg-surface-1 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-fg">Saved Scenario Library</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onCompareScenarios}
                  disabled={selectedScenarioIds.length < 2 || comparing}
                  className="text-xs h-7"
                >
                  {comparing ? "Comparing..." : `Compare Selected (${selectedScenarioIds.length})`}
                </Button>
              </div>

              <div className="space-y-2">
                {savedScenarios.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-center justify-between p-2.5 rounded bg-surface-2 border border-border text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedScenarioIds.includes(sc.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            onSetSelectedScenarioIds([...selectedScenarioIds, sc.id]);
                          } else {
                            onSetSelectedScenarioIds(
                              selectedScenarioIds.filter((id) => id !== sc.id)
                            );
                          }
                        }}
                        className="rounded accent-brand"
                      />
                      <div>
                        <span className="font-semibold text-fg">{sc.name}</span>
                        {sc.description && (
                          <span className="text-2xs text-fg-muted block">{sc.description}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSetAssumptions(sc.assumptions);
                          onRunSimulation(sc.assumptions);
                          toast.info(`Loaded scenario "${sc.name}"`);
                        }}
                        className="text-2xs font-mono text-brand hover:underline font-semibold"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(sc.id)}
                        className="text-fg-subtle hover:text-negative"
                        aria-label="Delete scenario"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Saved Scenario"
        description="Are you sure you want to permanently delete this saved macroeconomic scenario? This action cannot be undone."
        confirmLabel="Delete Scenario"
        variant="destructive"
        onConfirm={handleDeleteScenario}
      />
    </div>
  );
}
