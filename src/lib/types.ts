// GDP / National Accounts data types
export interface GDPDataPoint {
  quarter: string;
  year: string;
  period: string;
  gdpGrowth: number | null;
  gvaAgriculture: number | null;
  gvaIndustry: number | null;
  gvaServices: number | null;
  gdpNominal: number | null; // in lakh crore INR
  estimateStatus: string | null;
}

// Consumer Price Index data types
export interface CPIDataPoint {
  month: string;
  /** Calendar year of the official observation. */
  year: string;
  fiscalYear: string;
  period: string;
  cpiGeneral: number | null;
  cpiFood: number | null;
  cpiFuel: number | null;
  cpiHousing: number | null;
  cpiClothing: number | null;
  inflationRate: number | null;
  inflationSource: "official" | "calculated" | null;
}

// Wholesale Price Index data types
export interface WPIDataPoint {
  month: string;
  /** Calendar year of the official observation. */
  year: string;
  fiscalYear: string;
  period: string;
  wpiAll: number | null;
  wpiPrimary: number | null;
  wpiFuel: number | null;
  wpiManufactured: number | null;
  wpiInflation: number | null;
  wpiInflationSource: "calculated" | null;
}

// Index of Industrial Production data types
export interface IIPDataPoint {
  month: string;
  /** Calendar year of the official observation. */
  year: string;
  fiscalYear: string;
  period: string;
  iipGeneral: number | null;
  iipMining: number | null;
  iipManufacturing: number | null;
  iipElectricity: number | null;
  growthRate: number | null;
}

// Summary statistics
export interface SummaryStats {
  gdpGrowth: {
    value: number | null;
    quarter: string;
    trend: "up" | "down" | "stable";
  };
  cpiInflation: {
    value: number | null;
    month: string;
    trend: "up" | "down" | "stable";
  };
  wpiInflation: {
    value: number | null;
    month: string;
    trend: "up" | "down" | "stable";
  };
  iipGrowth: {
    value: number | null;
    month: string;
    trend: "up" | "down" | "stable";
  };
}

// API response types
export type DatasetStatus = "LIVE" | "UPDATING" | "STALE" | "OFFLINE";

export interface APIResponse<T> {
  data: T | null;
  status: DatasetStatus;
  lastSuccessfulFetch: string | null;
  source: string;
  error?: string;
  metadata?: Record<string, string>;
}

export type ForecastIndicator =
  | "gdp_real_growth"
  | "cpi_inflation"
  | "wpi_inflation"
  | "iip_growth";

export type ForecastModel =
  | "naive"
  | "seasonal_naive"
  | "arima"
  | "sarima"
  | "random_forest"
  | "xgboost";

export interface ForecastPoint {
  observation_period: string;
  observation_start: string;
  horizon: number;
  value: number;
  lower_bound: number | null;
  upper_bound: number | null;
}

export interface ForecastMetrics {
  mae: number | null;
  rmse: number | null;
  smape: number | null;
  directional_accuracy: number | null;
  test_observations: number;
  test_period_start: string | null;
  test_period_end: string | null;
  method: string;
}

export interface ForecastResponse {
  indicator_code: ForecastIndicator;
  model: ForecastModel;
  model_version: string;
  status: "success" | "insufficient_data" | "failed";
  warning: string | null;
  training_observation_count: number;
  training_period_start: string | null;
  training_period_end: string | null;
  metrics: ForecastMetrics | null;
  forecasts: ForecastPoint[];
  persisted: boolean;
}

export interface ForecastComparison {
  indicator_code: ForecastIndicator;
  models: Array<Record<string, unknown>>;
}

// Phase 6: Economic Decision Support System Types

export type ScenarioType = "optimistic" | "baseline" | "pessimistic" | "custom";

export interface ScenarioAssumptions {
  gdp_growth_change: number;
  cpi_inflation_change: number;
  wpi_inflation_change: number;
  iip_growth_change: number;
  interest_rate_change: number;
}

export interface IndicatorImpact {
  indicator_code: string;
  indicator_name: string;
  baseline_value: number | null;
  baseline_period: string | null;
  adjusted_value: number | null;
  change: number;
  percentage_change: number | null;
  direction: "increase" | "decrease" | "unchanged";
  impact_explanation: string;
  data_source: string;
  data_period: string | null;
  is_hypothetical: boolean;
}

export interface SimulationResponse {
  assumptions: ScenarioAssumptions;
  impacts: IndicatorImpact[];
  methodology: string;
  caveats: string[];
  computed_at: string;
}

export interface ScenarioResponse {
  id: string;
  name: string;
  scenario_type: ScenarioType;
  assumptions: ScenarioAssumptions;
  impacts: IndicatorImpact[];
  description: string | null;
  methodology: string;
  caveats: string[];
  created_at: string;
}

export interface ScenarioComparisonResponse {
  scenarios: ScenarioResponse[];
  comparison_summary: Record<
    string,
    {
      indicator_name: string;
      values: Record<string, number | null>;
      changes: Record<string, number | null>;
    }
  >;
  methodology: string;
}

export interface SensitivityResult {
  input_indicator: string;
  input_change: number;
  affected_indicators: IndicatorImpact[];
  correlation_data: Record<
    string,
    {
      correlation: number | null;
      elasticity_beta: number | null;
      sample_size: number;
      estimation_note: string;
    }
  >;
  methodology: string;
  limitations: string[];
  status: "success" | "insufficient_data" | "partial";
}

export type SectorRiskSeverity = "low" | "medium" | "high" | "data_unavailable";

export interface SectorRisk {
  sector: string;
  supporting_indicators: string[];
  identified_risks: string[];
  risk_severity: SectorRiskSeverity;
  supporting_evidence: string[];
  explanation: string;
  data_sources: string[];
  observation_period: string | null;
}

export interface SectorRiskResponse {
  sectors: SectorRisk[];
  methodology: string;
  assessment_date: string;
  caveats: string[];
}

export interface StateComparisonResult {
  status: "available" | "state_data_unavailable";
  message: string;
  national_data: IndicatorImpact[] | null;
  state_data: Record<string, IndicatorImpact[]> | null;
  ranked_states?: Array<{
    state_code: string;
    state_name: string;
    financial_year: string;
    value: number;
    unit: string;
    growth_rate: number;
    constant_crore: number;
    current_crore: number;
    share_of_gdp_pct: number;
    source: string;
  }> | null;
  methodology: string | null;
}

export interface StateSummary {
  state_code: string;
  state_name: string;
  capital: string;
  share_of_gdp_pct: number;
  observation_count: number;
  earliest_year: string;
  latest_year: string;
  latest_gsdp_constant_crore: number;
  latest_gsdp_current_crore: number;
  latest_growth_rate: number;
  latest_observation_type?: string;
  source_name: string;
  source_url: string;
}

export interface StateForecastPoint {
  financial_year: string;
  forecast_value: number;
  lower_bound: number;
  upper_bound: number;
  prediction_lower_bound?: number;
  prediction_upper_bound?: number;
  confidence_level: number;
  observation_type?: string;
  period_label?: string;
  horizon_step?: number;
}

export interface StateHistoricalPoint {
  financial_year: string;
  actual_value: number;
  observation_type?: string;
  period_label?: string;
  publication_date?: string;
  source_name?: string;
}

export interface StateForecastResponse {
  state_code: string;
  state_name: string;
  capital?: string;
  share_of_gdp_pct?: number;
  geographic_scope?: string;
  indicator_code: string;
  indicator_label: string;
  unit: string;
  base_year: string;
  model_name: string;
  training_observations: number;
  sample_size?: number;
  test_sample_size?: number;
  latest_actual_period: string;
  latest_actual_value: number;
  latest_observation_type?: string;
  latest_actual_type?: string;
  validation_mape: number;
  validation_mae?: number;
  validation_rmse: number;
  validation_smape?: number;
  validation_method?: string;
  forecast_horizon_years: number;
  historical_series: StateHistoricalPoint[];
  forecast_series: StateForecastPoint[];
  data_source: string;
  data_source_url: string;
  notes?: string;
}

// Phase 6 Redesign: Real-Time Economic Intelligence Types

export type MovementClassification = "increasing" | "decreasing" | "stable" | "volatile";

export type MacroHealth = "resilient" | "moderate" | "fragile" | "uncertain";

export type RiskCategory =
  | "inflation"
  | "growth"
  | "industrial"
  | "divergence"
  | "anomaly"
  | "structural";

export type RiskSeverity = "low" | "medium" | "high";

export interface IndicatorOverviewItem {
  indicator_code: string;
  name: string;
  frequency: string;
  value: number | null;
  unit: string;
  previous_value: number | null;
  change: number | null;
  percentage_change: number | null;
  direction: "up" | "down" | "stable";
  movement_classification: MovementClassification;
  observation_period: string | null;
  observation_start: string | null;
  publication_date: string | null;
  source: string;
  source_url: string;
  source_status: "LIVE" | "STALE" | "OFFLINE";
  is_market_data: boolean;
}

export interface EconomicIntelligenceOverviewResponse {
  indicators: IndicatorOverviewItem[];
  rbi_policy_rate: number | null;
  policy_rate_source: string;
  overall_macro_health: MacroHealth;
  health_summary: string;
  last_updated_at: string;
  freshness_notice: string;
}

export interface EconomicRiskItem {
  id: string;
  category: RiskCategory;
  severity: RiskSeverity;
  title: string;
  indicator_involved: string;
  supporting_observation: string;
  historical_comparison: string;
  detection_methodology: string;
  date_detected: string;
  explanation: string;
}

export interface EconomicRiskIntelligenceResponse {
  risks: EconomicRiskItem[];
  total_detected: number;
  high_severity_count: number;
  medium_severity_count: number;
  low_severity_count: number;
  methodology: string;
  evaluated_at: string;
}

export interface PredictiveIndicatorForecast {
  indicator_code: string;
  indicator_name: string;
  model_name: string;
  horizon: number;
  observations_used: number;
  forecast_points: ForecastPoint[];
  metrics: ForecastMetrics | null;
  generated_at: string;
  disclaimer: string;
}

export interface PredictiveEconomicAnalysisResponse {
  forecasts: PredictiveIndicatorForecast[];
  methodology: string;
  disclaimer: string;
}
