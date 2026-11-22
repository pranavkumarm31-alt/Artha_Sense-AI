import math
import re
from datetime import date, datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


ValueType = Literal["official", "calculated", "forecast", "scenario"]
Frequency = Literal["monthly", "quarterly"]
SourceStatus = Literal["LIVE", "STALE"]


def is_fiscal_year(value: str) -> bool:
    match = re.fullmatch(r"(\d{4})-(\d{2})", value)
    return bool(match and str(int(match.group(1)) + 1)[-2:] == match.group(2))


class Observation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_key: str = Field(pattern=r"^[a-z0-9_-]+$")
    metric_code: str = Field(pattern=r"^[a-z0-9_-]+$")
    name: str = Field(min_length=1, max_length=160)
    frequency: Frequency
    observation_period: str = Field(min_length=1, max_length=80)
    observation_start: date
    fiscal_year: str | None = None
    quarter: str | None = None
    month: int | None = Field(default=None, ge=1, le=12)
    value: float
    value_type: ValueType
    unit: str = Field(min_length=1, max_length=40)
    base_year: str | None = Field(default=None, max_length=20)
    source_status: SourceStatus
    last_fetched_at: datetime
    publication_date: date | None = None
    source_metadata: dict[str, object] = Field(default_factory=dict)

    @field_validator("value")
    @classmethod
    def value_must_be_finite(cls, value: float) -> float:
        if not math.isfinite(value):
            raise ValueError("Observation values must be finite.")
        return value

    @model_validator(mode="after")
    def period_fields_must_match_frequency(self) -> "Observation":
        if self.frequency == "monthly":
            if self.month is None or self.quarter is not None:
                raise ValueError("Monthly observations require a month and cannot have a quarter.")
            if self.fiscal_year is None or not is_fiscal_year(self.fiscal_year):
                raise ValueError("Monthly observations require a valid April-March fiscal year.")
            if self.observation_start.day != 1 or self.observation_start.month != self.month:
                raise ValueError("Monthly period start must be the first day of its observation month.")
            start_year = self.observation_start.year if self.month >= 4 else self.observation_start.year - 1
            expected_fiscal_year = f"{start_year}-{str(start_year + 1)[-2:]}"
            if self.fiscal_year != expected_fiscal_year:
                raise ValueError("Monthly fiscal year does not match the observation month.")
        else:
            if self.month is not None or self.quarter not in {"Q1", "Q2", "Q3", "Q4"}:
                raise ValueError("Quarterly observations require Q1-Q4 and cannot have a month.")
            if self.fiscal_year is None or not is_fiscal_year(self.fiscal_year):
                raise ValueError("Quarterly observations require a valid fiscal year.")
            start_month = 4 + 3 * (int(self.quarter[1]) - 1)
            fiscal_start_year = int(self.fiscal_year[:4])
            expected_start = date(
                fiscal_start_year + (start_month - 1) // 12,
                (start_month - 1) % 12 + 1,
                1,
            )
            if self.observation_start != expected_start:
                raise ValueError("Quarter start does not match the fiscal year and quarter.")
        return self


class SourceFetch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_key: str = Field(pattern=r"^[a-z0-9_-]+$")
    dataset: str = Field(min_length=1, max_length=100)
    status: SourceStatus
    last_successful_fetch: datetime
    observation_count: int = Field(ge=0)


class SourceFailure(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_key: str = Field(pattern=r"^[a-z0-9_-]+$")
    dataset: str = Field(min_length=1, max_length=100)
    error: str = Field(min_length=1, max_length=500)


class IngestRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_name: str = Field(default="Ministry of Statistics and Programme Implementation (MoSPI)")
    source_url: str = Field(default="https://mcp.mospi.gov.in/")
    fetches: list[SourceFetch] = Field(min_length=1)
    failed_sources: list[SourceFailure] = Field(default_factory=list)
    observations: list[Observation] = Field(min_length=1)

    @model_validator(mode="after")
    def observations_must_have_fetch_metadata(self) -> "IngestRequest":
        source_keys = {fetch.source_key for fetch in self.fetches}
        missing = {item.source_key for item in self.observations} - source_keys
        if missing:
            raise ValueError(f"Missing fetch metadata for sources: {', '.join(sorted(missing))}")
        keys = [
            (item.source_key, item.metric_code, item.observation_period)
            for item in self.observations
        ]
        if len(keys) != len(set(keys)):
            raise ValueError("Duplicate observations must be removed before ingestion.")
        fetched_keys = [fetch.source_key for fetch in self.fetches]
        failed_keys = {failure.source_key for failure in self.failed_sources}
        if (
            len(set(fetched_keys)) != len(fetched_keys)
            or len(failed_keys) != len(self.failed_sources)
            or set(fetched_keys) & failed_keys
        ):
            raise ValueError("Each source must have exactly one success or failure result.")
        return self


class IngestResponse(BaseModel):
    status: Literal["success", "partial"]
    sources: int
    observations_received: int
    observations_upserted: int
    fetched_at: datetime
    failed_sources: list[str] = Field(default_factory=list)


class StoredObservation(BaseModel):
    source_key: str
    source_name: str
    source_url: str
    metric_code: str
    name: str
    frequency: Frequency
    observation_period: str
    observation_start: date
    fiscal_year: str | None
    quarter: str | None
    month: int | None
    value: float
    value_type: ValueType
    unit: str
    base_year: str | None
    source_status: SourceStatus
    last_fetched_at: datetime


IndicatorCode = Literal[
    "gdp_real_growth",
    "cpi_inflation",
    "wpi_inflation",
    "iip_growth",
]
ForecastModel = Literal[
    "naive",
    "seasonal_naive",
    "arima",
    "sarima",
    "random_forest",
    "xgboost",
]


class ForecastGenerateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    indicator_code: IndicatorCode
    model: ForecastModel = "naive"
    horizon: int = Field(default=3, ge=1, le=12)
    persist: bool = True

    @model_validator(mode="after")
    def horizon_must_match_frequency(self) -> "ForecastGenerateRequest":
        if self.indicator_code == "gdp_real_growth":
            if self.horizon not in {1, 2, 4}:
                raise ValueError("GDP forecast horizon must be 1, 2 or 4 quarters.")
        elif self.horizon not in {1, 3, 6, 12}:
            raise ValueError("Monthly forecast horizon must be 1, 3, 6 or 12 months.")
        return self


class ForecastMetricsResponse(BaseModel):
    mae: float | None
    rmse: float | None
    smape: float | None
    directional_accuracy: float | None
    test_observations: int
    test_period_start: date | None
    test_period_end: date | None
    method: str


class ForecastPointResponse(BaseModel):
    observation_period: str
    observation_start: date
    horizon: int
    value: float
    lower_bound: float | None
    upper_bound: float | None


class ForecastGenerateResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    indicator_code: IndicatorCode
    model: ForecastModel
    model_version: str
    status: Literal["success", "insufficient_data", "failed"]
    warning: str | None = None
    training_observation_count: int
    training_period_start: date | None
    training_period_end: date | None
    metrics: ForecastMetricsResponse | None
    forecasts: list[ForecastPointResponse]
    persisted: bool


class SavedForecastResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    indicator_code: str
    model: str
    model_version: str
    observation_period: str
    observation_start: date
    horizon: int
    value: float
    lower_bound: float | None
    upper_bound: float | None
    unit: str
    generated_at: datetime
    training_period_start: date | None
    training_period_end: date | None


class ModelComparisonResponse(BaseModel):
    indicator_code: IndicatorCode
    models: list[dict[str, object]]


class HistoricalVersusForecastResponse(BaseModel):
    indicator_code: IndicatorCode
    model: ForecastModel
    historical: list[StoredObservation]
    forecasts: list[ForecastPointResponse]


AnalysisIndicator = Literal[
    "gdp_real_growth",
    "gva_agriculture",
    "gva_industry",
    "gva_services",
    "cpi_inflation",
    "wpi_inflation",
    "iip_growth",
]


class AnalysisPoint(BaseModel):
    observation_start: date
    observation_period: str
    value: float
    value_type: ValueType | None = None
    period_change: float | None
    year_on_year_change: float | None
    year_on_year_percent_change: float | None
    moving_average_3: float | None
    moving_average_6: float | None
    moving_average_12: float | None
    rolling_volatility_3: float | None
    deviation_from_ma: float | None


class TrendAnalysisResponse(BaseModel):
    indicator_code: AnalysisIndicator
    frequency: Frequency
    observation_count: int
    sample_start: date | None
    sample_end: date | None
    trend: str
    change_direction: str
    latest: AnalysisPoint | None
    series: list[AnalysisPoint]
    methodology: str


class GrowthAnalysisResponse(BaseModel):
    indicator_code: AnalysisIndicator
    frequency: Frequency
    observation_count: int
    series: list[AnalysisPoint]
    methodology: str


class VolatilityResponse(BaseModel):
    indicator_code: AnalysisIndicator
    frequency: Frequency
    window: int
    observation_count: int
    historical_min: float | None
    historical_max: float | None
    rolling_values: list[dict[str, object]]
    methodology: str


class CorrelationResponse(BaseModel):
    left_indicator: AnalysisIndicator
    right_indicator: AnalysisIndicator
    correlation: float | None
    sample_size: int
    method: str
    alignment: str
    caveat: str


class EconomicInsightResponse(BaseModel):
    indicator_code: AnalysisIndicator
    indicator: str
    observation_period: str
    observation_start: date
    actual_value: float
    comparison_period: str
    comparison_value: float
    magnitude: float
    magnitude_unit: str
    year_on_year_change: float | None
    classification: Literal["positive", "negative", "neutral"]
    evidence_strength: Literal["high", "limited"]
    trend: str
    calculation: str
    insight: str
    source: str
    source_url: str
    interpretation: str


class SectorAnalysisResponse(BaseModel):
    sectors: list[dict[str, object]]
    methodology: str


AnomalyIndicator = Literal[
    "gdp_real_growth",
    "gva_agriculture",
    "gva_industry",
    "gva_services",
    "cpi_inflation",
    "wpi_inflation",
    "iip_growth",
]
AnomalyMethod = Literal["zscore", "rolling", "isolation_forest", "seasonal_residual"]
AnomalySeverity = Literal["low", "medium", "high"]


class AnomalyDetectRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    indicator_code: AnomalyIndicator
    methods: list[AnomalyMethod] = Field(default_factory=lambda: ["zscore", "rolling"])
    threshold: float = Field(default=2.5, ge=1.0, le=6.0)
    rolling_window: int = Field(default=12, ge=3, le=60)
    contamination: float = Field(default=0.05, gt=0.0, lt=0.5)
    start: date | None = None
    end: date | None = None
    persist: bool = True

    @model_validator(mode="after")
    def date_range_must_be_valid(self) -> "AnomalyDetectRequest":
        if self.start is not None and self.end is not None and self.start > self.end:
            raise ValueError("start must be before or equal to end.")
        if len(set(self.methods)) != len(self.methods):
            raise ValueError("Duplicate detection methods are not allowed.")
        return self


class AnomalyTimelinePoint(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    observation_period: str
    observation_start: date
    actual_value: float
    expected_value: float | None = None
    expected_lower: float | None = None
    expected_upper: float | None = None
    is_anomaly: bool = False
    anomaly_score: float | None = None
    severity: AnomalySeverity | None = None


class AnomalyResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    indicator_code: str
    indicator_name: str
    observation_period: str
    observation_start: date
    actual_value: float
    expected_value: float
    expected_lower: float | None = None
    expected_upper: float | None = None
    absolute_deviation: float
    percentage_deviation: float | None
    anomaly_score: float
    detection_method: AnomalyMethod
    severity: AnomalySeverity
    detected_at: datetime
    source_key: str | None
    source_name: str | None
    source_url: str | None
    model_version: str
    model_parameters: dict[str, object]
    explanation: str


class AnomalyDetectResponse(BaseModel):
    indicator_code: AnomalyIndicator
    observation_count: int
    detected_count: int
    persisted_count: int
    methods: list[AnomalyMethod]
    anomalies: list[AnomalyResponse]
    timeline: list[AnomalyTimelinePoint] = Field(default_factory=list)


class AnomalySummaryResponse(BaseModel):
    total: int
    low: int
    medium: int
    high: int
    by_indicator: dict[str, int]


class ResearchChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question: str = Field(min_length=1, max_length=4000)
    conversation_id: UUID | None = None

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("question must not be blank.")
        return normalized


class ResearchEvidence(BaseModel):
    id: str
    kind: Literal["observation", "forecast", "analysis", "anomaly", "document"]
    title: str
    content: str
    source_name: str
    source_url: str
    observation_period: str | None = None
    publication_date: date | None = None
    metadata: dict[str, object] = Field(default_factory=dict)


class ResearchChatResponse(BaseModel):
    conversation_id: str
    answer: str
    citations: list[ResearchEvidence]
    generated_at: datetime


class ResearchMessageResponse(BaseModel):
    role: Literal["user", "assistant"]
    content: str
    citations: list[ResearchEvidence] = Field(default_factory=list)
    created_at: datetime


class ResearchConversationResponse(BaseModel):
    id: UUID
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[ResearchMessageResponse] = Field(default_factory=list)


class ResearchRetrieveRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: str = Field(min_length=1, max_length=2000)
    indicator_code: AnalysisIndicator | None = None
    source: str | None = Field(default=None, max_length=200)
    start: date | None = None
    end: date | None = None
    limit: int = Field(default=8, ge=1, le=20)

    @model_validator(mode="after")
    def valid_date_range(self) -> "ResearchRetrieveRequest":
        self.query = self.query.strip()
        if not self.query:
            raise ValueError("query must not be blank.")
        if self.start and self.end and self.start > self.end:
            raise ValueError("start must be on or before end.")
        return self


class ResearchDocumentMetadata(BaseModel):
    id: str
    title: str
    source_name: str
    source_url: str
    publication_date: date | None
    version: str
    content_sha256: str
    created_at: datetime


class ResearchSourceResponse(BaseModel):
    source_name: str
    source_url: str
    source_type: Literal["economic_data", "document"]
    latest_observation: date | None = None
    publication_date: date | None = None


class ResearchModelResponse(BaseModel):
    provider: Literal["ollama", "openai", "standalone"]
    status: Literal["connected", "configured", "deterministic_grounding", "offline"]
    active_model: str
    available_models: list[str] = Field(default_factory=list)
    details: dict[str, object] = Field(default_factory=dict)


# --- Phase 6: Decision Support Schemas ---

ScenarioType = Literal["optimistic", "baseline", "pessimistic", "custom"]


class ScenarioAssumptions(BaseModel):
    model_config = ConfigDict(extra="forbid")

    gdp_growth_change: float = Field(default=0.0, ge=-10.0, le=10.0)
    cpi_inflation_change: float = Field(default=0.0, ge=-10.0, le=10.0)
    wpi_inflation_change: float = Field(default=0.0, ge=-10.0, le=10.0)
    iip_growth_change: float = Field(default=0.0, ge=-10.0, le=10.0)
    interest_rate_change: float = Field(default=0.0, ge=-5.0, le=5.0)


class CreateScenarioRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=200)
    scenario_type: ScenarioType
    assumptions: ScenarioAssumptions
    description: str | None = Field(default=None, max_length=1000)


class SimulationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    assumptions: ScenarioAssumptions


class SensitivityRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    indicator_code: Literal["gdp_real_growth", "cpi_inflation", "wpi_inflation", "iip_growth"]
    change_amount: float = Field(default=1.0, ge=-5.0, le=5.0)


class CompareRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    scenario_ids: list[UUID] = Field(min_length=2, max_length=5)


class StateComparisonRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    states: list[str] = Field(min_length=1, max_length=15)
    indicator_code: Literal[
        "gdp_real_growth",
        "cpi_inflation",
        "wpi_inflation",
        "iip_growth",
        "gsdp_growth",
        "gsdp_constant",
        "gsdp_current",
    ] = "gdp_real_growth"


class IndicatorImpact(BaseModel):
    indicator_code: str
    indicator_name: str
    baseline_value: float | None
    baseline_period: str | None
    adjusted_value: float | None
    change: float
    percentage_change: float | None
    direction: Literal["increase", "decrease", "unchanged"]
    impact_explanation: str
    data_source: str
    data_period: str | None
    is_hypothetical: bool = True


class SimulationResponse(BaseModel):
    assumptions: ScenarioAssumptions
    impacts: list[IndicatorImpact]
    methodology: str
    caveats: list[str]
    computed_at: datetime


class ScenarioResponse(BaseModel):
    id: str
    name: str
    scenario_type: ScenarioType
    assumptions: ScenarioAssumptions
    impacts: list[IndicatorImpact]
    description: str | None
    methodology: str
    caveats: list[str]
    created_at: datetime


class ScenarioComparisonResponse(BaseModel):
    scenarios: list[ScenarioResponse]
    comparison_summary: dict[str, object]
    methodology: str


class SensitivityResult(BaseModel):
    input_indicator: str
    input_change: float
    affected_indicators: list[IndicatorImpact]
    correlation_data: dict[str, object]
    methodology: str
    limitations: list[str]
    status: Literal["success", "insufficient_data", "partial"]


class SectorRisk(BaseModel):
    sector: str
    supporting_indicators: list[str]
    identified_risks: list[str]
    risk_severity: Literal["low", "medium", "high", "data_unavailable"]
    supporting_evidence: list[str]
    explanation: str
    data_sources: list[str]
    observation_period: str | None


class SectorRiskResponse(BaseModel):
    sectors: list[SectorRisk]
    methodology: str
    assessment_date: datetime
    caveats: list[str]


class StateComparisonResult(BaseModel):
    status: Literal["available", "state_data_unavailable"]
    message: str
    national_data: list[IndicatorImpact] | None = None
    state_data: dict[str, list[IndicatorImpact]] | None = None
    ranked_states: list[dict[str, Any]] | None = None
    methodology: str | None = None


# --- State-Wise Economic Prediction Schemas ---

class StateSummary(BaseModel):
    state_code: str
    state_name: str
    capital: str
    share_of_gdp_pct: float
    observation_count: int
    earliest_year: str
    latest_year: str
    latest_gsdp_constant_crore: float
    latest_gsdp_current_crore: float
    latest_growth_rate: float
    latest_observation_type: str = "official_actual"
    source_name: str
    source_url: str


class StateForecastRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    indicator: Literal["gsdp_growth", "gsdp_constant", "gsdp_current"] = "gsdp_growth"
    horizon: int = Field(default=3, ge=1, le=5)
    model_name: Literal["auto", "linear_trend", "autoregressive", "cagr"] = "auto"


class StateForecastPoint(BaseModel):
    financial_year: str
    forecast_value: float
    lower_bound: float
    upper_bound: float
    prediction_lower_bound: float | None = None
    prediction_upper_bound: float | None = None
    confidence_level: float = 0.95
    observation_type: str = "ai_forecast"
    period_label: str | None = None
    horizon_step: int | None = None


class StateHistoricalPoint(BaseModel):
    financial_year: str
    actual_value: float
    observation_type: str = "official_actual"
    period_label: str | None = None
    publication_date: str | None = None
    source_name: str | None = None


class StateForecastResponse(BaseModel):
    state_code: str
    state_name: str
    capital: str | None = None
    share_of_gdp_pct: float | None = None
    geographic_scope: str | None = None
    indicator_code: str
    indicator_label: str
    unit: str
    base_year: str
    model_name: str
    training_observations: int
    sample_size: int | None = None
    test_sample_size: int | None = None
    latest_actual_period: str
    latest_actual_value: float
    latest_observation_type: str | None = None
    validation_mape: float
    validation_mae: float | None = None
    validation_rmse: float
    validation_method: str | None = None
    forecast_horizon_years: int
    historical_series: list[StateHistoricalPoint]
    forecast_series: list[StateForecastPoint]
    data_source: str
    data_source_url: str
    notes: str | None = None


# --- Phase 6 Redesign: Real-Time Economic Intelligence Schemas ---

class IndicatorOverviewItem(BaseModel):
    indicator_code: str
    name: str
    frequency: str
    value: float | None
    unit: str
    previous_value: float | None
    change: float | None
    percentage_change: float | None
    direction: Literal["up", "down", "stable"]
    movement_classification: Literal["increasing", "decreasing", "stable", "volatile"]
    observation_period: str | None
    observation_start: date | None
    publication_date: date | None
    source: str
    source_url: str
    source_status: Literal["LIVE", "STALE", "OFFLINE"]
    is_market_data: bool = False


class EconomicIntelligenceOverviewResponse(BaseModel):
    indicators: list[IndicatorOverviewItem]
    rbi_policy_rate: float | None
    policy_rate_source: str
    overall_macro_health: Literal["resilient", "moderate", "fragile", "uncertain"]
    health_summary: str
    last_updated_at: datetime
    freshness_notice: str


class EconomicRiskItem(BaseModel):
    id: str
    category: Literal["inflation", "growth", "industrial", "divergence", "anomaly", "structural"]
    severity: Literal["low", "medium", "high"]
    title: str
    indicator_involved: str
    supporting_observation: str
    historical_comparison: str
    detection_methodology: str
    date_detected: date
    explanation: str


class EconomicRiskIntelligenceResponse(BaseModel):
    risks: list[EconomicRiskItem]
    total_detected: int
    high_severity_count: int
    medium_severity_count: int
    low_severity_count: int
    methodology: str
    evaluated_at: datetime


class PredictiveIndicatorForecast(BaseModel):
    indicator_code: str
    indicator_name: str
    model_name: str
    horizon: int
    observations_used: int
    forecast_points: list[ForecastPointResponse]
    metrics: ForecastMetricsResponse | None
    generated_at: datetime
    disclaimer: str


class PredictiveEconomicAnalysisResponse(BaseModel):
    forecasts: list[PredictiveIndicatorForecast]
    methodology: str
    disclaimer: str


