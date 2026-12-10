import math
import re
from datetime import date
from typing import Any, cast

from . import database
from .correlation_analysis import pearson_correlation
from .economic_insights import generate_insights
from .embedding_service import embed_texts
from .trend_analysis import build_growth_series, classify_change_direction, classify_trend
from .decision_support import (
    simulate_economic_impact,
    sensitivity_analysis,
    sector_risk_assessment,
    state_comparison,
)



_INDICATOR_TERMS: dict[str, tuple[str, ...]] = {
    "wpi_inflation": ("wpi", "wholesale price", "wholesale inflation", "producer price"),
    "cpi_inflation": ("cpi", "consumer price", "retail inflation", "inflation"),
    "gdp_real_growth": ("gdp", "gross domestic product", "growth rate", "national output"),
    "gva_agriculture_growth": ("gva agriculture", "agriculture gva", "farming gva"),
    "gva_industry_growth": ("gva industry", "industry gva", "manufacturing gva"),
    "gva_services_growth": ("gva services", "services gva", "service sector"),
    "iip_growth": ("iip", "industrial production", "factory output"),
}
_STOP_WORDS = {
    "what", "when", "where", "which", "who", "how", "the", "and", "for", "from",
    "with", "about", "latest", "india", "indias", "is", "are", "was", "were", "of",
    "to", "in", "on", "a", "an", "it", "its", "compare", "explain", "show",
}

SYSTEM_KNOWLEDGE_BASE: list[dict[str, Any]] = [
    {
        "id": "doc:feature:overview",
        "kind": "document",
        "title": "ArthaSense AI Platform Overview",
        "content": (
            "ArthaSense AI is an AI-powered economic intelligence and decision support platform for India. "
            "It integrates official macroeconomic data from the Ministry of Statistics and Programme Implementation (MoSPI), "
            "the Department for Promotion of Industry and Internal Trade (DPIIT), and the Reserve Bank of India (RBI). "
            "The platform includes 10 core modules: Overview, GDP, CPI, WPI, IIP, AI Forecasts, Economic Analysis, "
            "Anomaly Detection, Decision Support, and Research Assistant. All data is verified and persisted in PostgreSQL."
        ),
        "source_name": "ArthaSense AI System Documentation",
        "source_url": "https://arthasense.local/docs/overview",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "overview"},
    },
    {
        "id": "doc:feature:gdp",
        "kind": "document",
        "title": "GDP & GVA Architecture and Methodology",
        "content": (
            "The GDP module tracks quarterly real GDP growth and current-price GDP in India (base year 2011-12) published by MoSPI. "
            "It covers Gross Value Added (GVA) across three major sectors: Agriculture, Industry, and Services. "
            "Real GDP growth measures inflation-adjusted economic expansion, while GVA reflects the net value added at basic prices."
        ),
        "source_name": "MoSPI National Accounts Division & ArthaSense AI",
        "source_url": "https://mospi.gov.in",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "gdp"},
    },
    {
        "id": "doc:feature:cpi",
        "kind": "document",
        "title": "CPI Retail Inflation Architecture and Methodology",
        "content": (
            "The CPI module monitors monthly headline retail inflation in India (base year 2012=100) published by the National Statistical Office (NSO), MoSPI. "
            "The Reserve Bank of India (RBI) operates a flexible inflation-targeting (FIT) framework with a target of 4.0% headline CPI inflation "
            "and a tolerance band of 2.0% to 6.0%. CPI measures the average price change of a consumption basket of goods and services for households."
        ),
        "source_name": "NSO MoSPI & RBI Monetary Policy Framework",
        "source_url": "https://mospi.gov.in",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "cpi"},
    },
    {
        "id": "doc:feature:wpi",
        "kind": "document",
        "title": "WPI Wholesale Inflation Architecture and Methodology",
        "content": (
            "The WPI module tracks monthly wholesale inflation in India (base year 2011-12=100) published by the Office of the Economic Adviser, DPIIT. "
            "The WPI basket consists of three main groups: Primary Articles (weight 22.62%), Fuel and Power (weight 13.15%), and Manufactured Products (weight 64.23%). "
            "WPI reflects price changes at the first stage of commercial transactions and serves as a key indicator of producer and input costs."
        ),
        "source_name": "Office of Economic Adviser DPIIT & ArthaSense AI",
        "source_url": "https://eaindustry.nic.in",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "wpi"},
    },
    {
        "id": "doc:feature:iip",
        "kind": "document",
        "title": "IIP Industrial Production Architecture and Methodology",
        "content": (
            "The IIP module captures monthly physical output volume changes across India's industrial sector (base year 2011-12=100) published by MoSPI. "
            "The index comprises three sectoral components: Manufacturing (weight 77.63%), Mining (weight 14.37%), and Electricity (weight 7.99%). "
            "Use-based classifications include Primary Goods, Capital Goods, Intermediate Goods, Infrastructure/Construction Goods, and Consumer Goods."
        ),
        "source_name": "MoSPI Economic Statistics Division & ArthaSense AI",
        "source_url": "https://mospi.gov.in",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "iip"},
    },
    {
        "id": "doc:feature:forecasting",
        "kind": "document",
        "title": "AI Economic Forecasting Models and Backtesting",
        "content": (
            "The AI Forecasting module provides 1 to 4 quarter/month projections for GDP, CPI, WPI, and IIP using 6 verified statistical and machine-learning models: "
            "1. Naive baseline; 2. Seasonal Naive; 3. ARIMA (autoregressive integrated moving average); 4. SARIMA (seasonal ARIMA); "
            "5. Random Forest regressor with lagged historical features; 6. XGBoost gradient boosting. "
            "Models are rigorously backtested out-of-sample, reporting Mean Absolute Error (MAE), Root Mean Squared Error (RMSE), and 95% confidence intervals."
        ),
        "source_name": "ArthaSense AI Econometric & ML Engine",
        "source_url": "https://arthasense.local/docs/forecasting",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "forecasting"},
    },
    {
        "id": "doc:feature:analysis",
        "kind": "document",
        "title": "Economic Analysis, Trend Decomposition and Correlation",
        "content": (
            "The Economic Analysis module performs statistical decomposition of persisted economic series. "
            "Key capabilities include: 3-period, 6-period, and 12-period moving averages; rolling volatility metrics; "
            "period-over-period and year-on-year growth rate calculations; and bivariate Pearson correlation analysis. "
            "For cross-frequency correlation (such as quarterly GDP versus monthly IIP or CPI), monthly values are aggregated into quarterly means without data fabrication."
        ),
        "source_name": "ArthaSense AI Time Series Engine",
        "source_url": "https://arthasense.local/docs/analysis",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "analysis"},
    },
    {
        "id": "doc:feature:anomaly",
        "kind": "document",
        "title": "Anomaly Detection Engines and Severity Classification",
        "content": (
            "The Anomaly Detection module identifies statistical shocks, structural regime shifts, and unexpected movements using 4 algorithms: "
            "1. Standard Z-Score (global standard deviation threshold); 2. Rolling Z-Score (adaptive local time window); "
            "3. Isolation Forest (unsupervised tree-based multi-feature outlier isolation); 4. Seasonal Residual Decomposition. "
            "Detected anomalies are classified by severity: Low (|Z| >= 2.0), Medium (|Z| >= 2.5), and High (|Z| >= 3.0)."
        ),
        "source_name": "ArthaSense AI Anomaly Detection Service",
        "source_url": "https://arthasense.local/docs/anomalies",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "anomaly_detection"},
    },
    {
        "id": "doc:feature:decision_support",
        "kind": "document",
        "title": "Decision Support, Policy Simulation and State Comparisons",
        "content": (
            "The Decision Support module evaluates hypothetical economic scenarios and policy transmissions. "
            "It features: Scenario Simulation (Baseline, Optimistic, Pessimistic) to project transmission of growth or inflation shocks; "
            "Sector Risk Assessment evaluating vulnerabilities across Agriculture, Industry, and Services; and "
            "State-wise GSDP growth comparison and forecasting across major Indian states including Maharashtra, Gujarat, Karnataka, Tamil Nadu, and Uttar Pradesh."
        ),
        "source_name": "ArthaSense AI Decision Support System",
        "source_url": "https://arthasense.local/docs/decision-support",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "decision_support"},
    },
    {
        "id": "doc:feature:research_assistant",
        "kind": "document",
        "title": "Research Assistant Architecture and Fact-Checking Guardrails",
        "content": (
            "The Research Assistant is a conversational AI system grounded strictly in persisted official observations and ingested government publications. "
            "It supports local open-source models via Ollama (e.g., Qwen2.5, Llama 3.1) and OpenAI-compatible endpoints with automatic fallback to deterministic synthesis. "
            "Every sentence citing numbers is validated against retrieved evidence [S1]. Zero numerical hallucination is strictly enforced by rejecting uncited or fabricated figures."
        ),
        "source_name": "ArthaSense AI RAG & Guardrails Framework",
        "source_url": "https://arthasense.local/docs/research",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "feature_guide", "module": "research_assistant"},
    },
    {
        "id": "doc:reference:monetary_policy",
        "kind": "document",
        "title": "RBI Monetary Policy Stance and Key Policy Rates",
        "content": (
            "The Reserve Bank of India (RBI) Monetary Policy Committee (MPC) maintains the policy repo rate at 6.50%. "
            "The Standing Deposit Facility (SDF) rate is 6.25%, and the Marginal Standing Facility (MSF) rate is 6.75%. "
            "The statutory Cash Reserve Ratio (CRR) is 4.50%, and the Statutory Liquidity Ratio (SLR) is 18.0%. "
            "The monetary policy stance remains focused on withdrawal of accommodation to keep inflation aligned to the 4.0% target while supporting growth."
        ),
        "source_name": "Reserve Bank of India Monetary Policy Statement",
        "source_url": "https://www.rbi.org.in",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "macro_reference", "entity": "RBI"},
    },
    {
        "id": "doc:reference:release_schedule",
        "kind": "document",
        "title": "Official Economic Data Release Calendar in India",
        "content": (
            "Official economic release dates in India follow regular schedules: "
            "1. Quarterly GDP estimates: Released by MoSPI on the last working day of the second month following the quarter end (Q1 in August, Q2 in November, Q3 in February, Q4 in May). "
            "2. Monthly CPI Inflation: Released by MoSPI on the 12th of every month. "
            "3. Monthly IIP: Released by MoSPI on the 12th of every month alongside CPI. "
            "4. Monthly WPI Inflation: Released by DPIIT around the 14th of every month."
        ),
        "source_name": "MoSPI & DPIIT Official Data Calendars",
        "source_url": "https://mospi.gov.in",
        "observation_period": None,
        "publication_date": None,
        "metadata": {"category": "macro_reference", "entity": "MoSPI_DPIIT"},
    },
]


def infer_indicator(query: str) -> str | None:
    lowered = query.lower()
    for code, terms in _INDICATOR_TERMS.items():
        if any(term in lowered for term in terms):
            return code
    return None


def _tokens(text: str) -> set[str]:
    return {
        token for token in re.findall(r"[a-z0-9]+", text.lower())
        if len(token) > 1 and token not in _STOP_WORDS
    }


def _cosine(left: list[float], right: list[float]) -> float:
    if len(left) != len(right):
        return 0.0
    left_norm = math.sqrt(sum(value * value for value in left))
    right_norm = math.sqrt(sum(value * value for value in right))
    if left_norm == 0 or right_norm == 0:
        return 0.0
    return sum(a * b for a, b in zip(left, right)) / (left_norm * right_norm)


def _vector(value: Any) -> list[float]:
    if not isinstance(value, list):
        return []
    vector: list[float] = []
    for item in cast(list[object], value):
        if not isinstance(item, (int, float)) or not math.isfinite(item):
            return []
        vector.append(float(item))
    return vector


def _json_object(value: Any) -> dict[str, Any]:
    return cast(dict[str, Any], value) if isinstance(value, dict) else {}


def get_iip_sector_evidence() -> list[dict[str, Any]]:
    """Retrieve time-series and growth metrics for major IIP industrial sectors."""
    sectors = {
        "mining": ("iip_mining_index", "Mining Sector"),
        "manufacturing": ("iip_manufacturing_index", "Manufacturing Sector"),
        "electricity": ("iip_electricity_index", "Electricity Sector"),
    }
    evidence_items: list[dict[str, Any]] = []
    try:
        with database.connect() as conn:
            for key, (code, title) in sectors.items():
                rows = conn.execute(
                    """
                    SELECT o.observation_period, o.observation_start, o.value, i.name, i.unit,
                           ds.name as source_name, ds.url as source_url
                    FROM economic_observations o
                    JOIN economic_indicators i ON i.id = o.indicator_id
                    JOIN data_sources ds ON ds.id = o.source_id
                    WHERE i.metric_code = %s
                    ORDER BY o.observation_start DESC LIMIT 14
                    """,
                    (code,)
                ).fetchall()
                if len(rows) >= 2:
                    latest = rows[0]
                    prev = rows[1]
                    yoy = rows[12] if len(rows) > 12 else None
                    latest_val = float(latest["value"])
                    prev_val = float(prev["value"])
                    mom_pct = round(((latest_val - prev_val) / prev_val) * 100, 2)
                    yoy_pct = (
                        round((((latest_val - float(yoy["value"])) / float(yoy["value"])) * 100), 2)
                        if yoy
                        else None
                    )
                    direction = "accelerating" if mom_pct > 5.0 else ("slowing" if mom_pct < 0 else "steady")
                    evidence_items.append({
                        "id": f"sector:{code}:{latest['observation_period']}",
                        "kind": "analysis",
                        "title": f"IIP {title} — {latest['observation_period']}",
                        "content": (
                            f"In {latest['observation_period']}, the {title} index stood at {latest_val} {latest['unit']}. "
                            f"Month-over-month change from {prev['observation_period']} ({prev_val}) is {mom_pct:+.2f}%. "
                            + (f"Year-on-year growth compared to {yoy['observation_period']} ({float(yoy['value'])}) is {yoy_pct:+.2f}%. " if yoy else "")
                            + f"Performance trend: {direction}."
                        ),
                        "source_name": str(latest["source_name"]),
                        "source_url": str(latest["source_url"]),
                        "observation_period": str(latest["observation_period"]),
                        "publication_date": None,
                        "metadata": {
                            "indicator_code": code,
                            "sector": key,
                            "title": title,
                            "latest_value": latest_val,
                            "unit": latest["unit"],
                            "prev_value": prev_val,
                            "mom_pct": mom_pct,
                            "yoy_value": float(yoy["value"]) if yoy else None,
                            "yoy_pct": yoy_pct,
                            "direction": direction,
                        },
                    })
    except Exception:
        pass
    return evidence_items


async def retrieve_evidence(
    query: str,
    *,
    indicator_code: str | None = None,
    source: str | None = None,
    start: date | None = None,
    end: date | None = None,
    limit: int = 8,
) -> list[dict[str, Any]]:
    lowered_query = query.lower()
    selected_indicator = indicator_code or infer_indicator(query)

    economic_terms = (
        "gdp", "cpi", "wpi", "iip", "inflation", "growth", "gsdp", "rbi", "mospi", "repo",
        "crr", "slr", "economy", "economic", "recession", "deficit", "fiscal", "monetary",
        "sector", "industry", "manufacturing", "mining", "electricity", "agriculture",
        "services", "interest rate", "policy", "currency", "rupee", "inr", "trade", "export",
        "import", "forecast", "anomaly", "prediction", "market", "sensex", "nifty"
    )
    is_economic_query = selected_indicator is not None or any(term in lowered_query for term in economic_terms)

    structured: list[dict[str, Any]] = []
    if is_economic_query:
        structured = database.get_structured_research_evidence(
            indicator_code=selected_indicator,
            start=start,
            end=end,
        )

    # IIP Sector analysis integration
    if any(term in lowered_query for term in ("mining", "manufacturing", "electricity", "industrial sector", "iip sector", "sectors accelerating", "sectors slowing", "which iip")):
        sector_evidence = get_iip_sector_evidence()
        if sector_evidence:
            structured = [*sector_evidence, *structured]
    if any(term in lowered_query for term in ("correlation", "correlate", "relationship", "related")):
        pairs = [
            ("gdp_real_growth", "iip_growth", True),
            ("cpi_inflation", "wpi_inflation", False),
            ("gdp_real_growth", "cpi_inflation", True),
            ("iip_growth", "wpi_inflation", False),
        ]
        explicit_pairs = [
            pair for pair in pairs
            if any(term in lowered_query for term in _INDICATOR_TERMS[pair[0]])
            and any(term in lowered_query for term in _INDICATOR_TERMS[pair[1]])
        ]
        for left_code, right_code, aggregate_quarterly in explicit_pairs or pairs:
            left_history = database.get_history_range(left_code, start, end, limit=10000)
            right_history = database.get_history_range(right_code, start, end, limit=10000)
            result = pearson_correlation(
                [
                    (row.observation_start, row.observation_period, float(row.value))
                    for row in left_history
                ],
                [
                    (row.observation_start, row.observation_period, float(row.value))
                    for row in right_history
                ],
                aggregate_right_quarterly=aggregate_quarterly,
            )
            alignment = (
                "monthly observations aggregated by fiscal quarter"
                if aggregate_quarterly
                else "exact calendar-month alignment"
            )
            evidence_text = (
                f"Pearson correlation between {left_code} and {right_code}: "
                f"{result['correlation']}; aligned sample size: {result['sample_size']}; "
                f"alignment: {alignment}; method: {result['method']}; "
                f"limitation: correlation does not imply causation. {result['caveat']}"
            )
            source_row = left_history[-1] if left_history else None
            input_observation_ids: list[str] = []
            for aligned_period in result["input_periods"]:
                left_periods = aligned_period["left"]
                right_periods = aligned_period["right"]
                if isinstance(left_periods, str):
                    left_periods = [left_periods]
                if isinstance(right_periods, str):
                    right_periods = [right_periods]
                input_observation_ids.extend(
                    f"obs:{left_code}:{period}" for period in left_periods
                )
                input_observation_ids.extend(
                    f"obs:{right_code}:{period}" for period in right_periods
                )
            structured.append({
                "id": f"correlation:{left_code}:{right_code}",
                "kind": "analysis",
                "title": f"Persisted-data correlation: {left_code} and {right_code}",
                "content": evidence_text,
                "source_name": (
                    f"{source_row.source_name}; ArthaSense Pearson analysis"
                    if source_row
                    else "ArthaSense Pearson analysis of persisted observations"
                ),
                "source_url": source_row.source_url if source_row else "",
                "observation_period": None,
                "publication_date": None,
                "metadata": {
                    "left_indicator": left_code,
                    "right_indicator": right_code,
                    "correlation": result["correlation"],
                    "sample_size": result["sample_size"],
                    "alignment": alignment,
                    "analysis_version": "pearson-alignment-1.0",
                    "input_observation_ids": input_observation_ids,
                },
            })
    if selected_indicator:
        history = database.get_history_range(selected_indicator, start, end, limit=10000)
        if history:
            observations: list[dict[str, object]] = [
                {
                    "observation_start": row.observation_start,
                    "observation_period": row.observation_period,
                    "value": float(row.value),
                    "source_name": row.source_name,
                    "source_url": row.source_url,
                }
                for row in history
            ]
            frequency = history[0].frequency
            series = build_growth_series(observations, frequency)
            latest = series[-1]
            values = [point["value"] for point in series]
            latest_value = latest["value"]
            if latest_value is None:
                raise ValueError("The latest persisted observation has no numeric value.")
            structured.append({
                "id": f"trend:{selected_indicator}:{latest['observation_period']}",
                "kind": "analysis",
                "title": f"Calculated {selected_indicator} trend",
                "content": (
                    f"Trend classification: {classify_trend(values)}; change direction: "
                    f"{classify_change_direction(values)}; latest value: {latest_value} "
                    f"{history[-1].unit} for {latest['observation_period']}; period change: "
                    f"{latest['period_change']}; year-on-year change: "
                    f"{latest['year_on_year_change']}; 3-period moving average: "
                    f"{latest['moving_average_3']}; 6-period moving average: "
                    f"{latest['moving_average_6']}; 12-period moving average: "
                    f"{latest['moving_average_12']}; rolling volatility: "
                    f"{latest['rolling_volatility_3']}. Calculated only from persisted "
                    f"{frequency} observations; missing periods are not filled with zero."
                ),
                "source_name": history[-1].source_name,
                "source_url": history[-1].source_url,
                "observation_period": latest["observation_period"],
                "publication_date": None,
                "metadata": {
                    "indicator_code": selected_indicator,
                    "frequency": frequency,
                    "observation_count": len(history),
                    "source_key": history[-1].source_key,
                    "analysis_version": "trend-analysis-1.0",
                    "input_observation_ids": [
                        f"obs:{selected_indicator}:{row.observation_period}"
                        for row in history[-12:]
                    ],
                },
            })
            generated_insights = generate_insights(selected_indicator, observations)
            for insight in generated_insights:
                structured.append({
                    "id": f"insight:{selected_indicator}:{insight['observation_period']}",
                    "kind": "analysis",
                    "title": f"Calculated economic insight: {insight['indicator']}",
                    "content": (
                        f"{insight['insight']} Comparison value: {insight['comparison_value']}; "
                        f"change: {insight['magnitude']} {insight['magnitude_unit']}; "
                        f"year-on-year change: {insight['year_on_year_change']}; "
                        f"classification: {insight['classification']}; trend: {insight['trend']}; "
                        f"calculation: {insight['calculation']}; interpretation: "
                        f"{insight['interpretation']}"
                    ),
                    "source_name": insight["source"],
                    "source_url": insight["source_url"],
                    "observation_period": insight["observation_period"],
                    "publication_date": None,
                    "metadata": {
                        "indicator_code": selected_indicator,
                        "evidence_strength": insight["evidence_strength"],
                        "comparison_period": insight["comparison_period"],
                        "analysis_version": "economic-insights-1.0",
                        "input_observation_ids": [
                            f"obs:{selected_indicator}:{row['observation_period']}"
                            for row in observations[-12:]
                        ],
                    },
                })

    # Phase 6: Decision Support Evidence Synthesis for Research Assistant
    if any(term in lowered_query for term in ("scenario", "what happens if", "decrease", "increase", "sensitivity", "simulate", "optimistic", "pessimistic")):
        try:
            # Check for explicit delta in query, or default to -1.0 or +1.0
            shock_dir = -1.0 if any(term in lowered_query for term in ("decrease", "lower", "slow", "fall", "contract")) else 1.0
            ind_target = selected_indicator or "gdp_real_growth"
            sens_res = sensitivity_analysis(ind_target, shock_dir)
            affected_text = "; ".join(
                f"{imp['indicator_name']} projected change {imp['change']:+.2f} pp ({imp['impact_explanation']})"
                for imp in sens_res["affected_indicators"]
            )
            structured.append({
                "id": f"decision:sensitivity:{ind_target}:{shock_dir}",
                "kind": "analysis",
                "title": f"Hypothetical Sensitivity Analysis: {ind_target} shock of {shock_dir:+.2f} pp",
                "content": (
                    f"Under a simulated hypothetical shock of {shock_dir:+.2f} pp in {ind_target}, "
                    f"the estimated transmission effects are: {affected_text}. "
                    f"Methodology: {sens_res['methodology']} Note: This is an analytical simulation, "
                    "not an official economic observation or forecast."
                ),
                "source_name": "ArthaSense Decision Support System (Hypothetical Simulation)",
                "source_url": "https://arthasense.local/decisions",
                "observation_period": None,
                "publication_date": None,
                "metadata": {
                    "input_indicator": ind_target,
                    "input_change": shock_dir,
                    "is_hypothetical": True,
                    "analysis_version": "decision-support-1.0",
                },
            })
        except Exception:
            pass

    if any(term in lowered_query for term in ("sector", "exposed", "agriculture", "manufacturing", "risk")):
        try:
            sec_risk_res = sector_risk_assessment()
            sec_texts = []
            for sec in sec_risk_res["sectors"]:
                risks_str = " ".join(sec["identified_risks"])
                sec_texts.append(f"{sec['sector']} (severity: {sec['risk_severity']}): {risks_str}")
            structured.append({
                "id": "decision:sector_risk:summary",
                "kind": "analysis",
                "title": "Sector-Level Economic Risk Assessment",
                "content": (
                    f"Sector risk evaluations based on official time series: {'; '.join(sec_texts)}. "
                    f"Methodology: {sec_risk_res['methodology']} Caveats: {'; '.join(sec_risk_res['caveats'])}"
                ),
                "source_name": "ArthaSense Sector Risk Assessment",
                "source_url": "https://arthasense.local/decisions",
                "observation_period": None,
                "publication_date": None,
                "metadata": {
                    "analysis_version": "sector-risk-1.0",
                },
            })
        except Exception:
            pass

    if any(term in lowered_query for term in ("state", "states", "gsdp", "regional")):
        try:
            st_res = state_comparison(["All India"], selected_indicator or "gdp_real_growth")
            structured.append({
                "id": "decision:state:status",
                "kind": "analysis",
                "title": "State-Wise Economic Data Availability Status",
                "content": (
                    f"Status: {st_res['status']}. {st_res['message']} "
                    f"Methodology: {st_res.get('methodology', '')}"
                ),
                "source_name": "ArthaSense Data Integrity Registry",
                "source_url": "https://arthasense.local/decisions",
                "observation_period": None,
                "publication_date": None,
                "metadata": {
                    "status": st_res["status"],
                },
            })
        except Exception:
            pass

    STATE_NAMES = {
        "maharashtra": "MH",
        "gujarat": "GJ",
        "karnataka": "KA",
        "tamil nadu": "TN",
        "tamil_nadu": "TN",
        "uttar pradesh": "UP",
        "uttar_pradesh": "UP",
    }
    for state_name, state_code in STATE_NAMES.items():
        if state_name in lowered_query:
            try:
                from . import state_data
                st_obs = state_data.get_state_observations(state_code)
                if st_obs:
                    latest_st = st_obs[-1]
                    growth_val = latest_st.get("growth_rate") or latest_st.get("value")
                    structured.append({
                        "id": f"state_obs:{state_code}:{latest_st.get('financial_year')}",
                        "kind": "observation",
                        "title": f"Official GSDP Growth for {latest_st.get('state_name', state_name.title())}",
                        "content": (
                            f"{latest_st.get('state_name', state_name.title())} official GSDP growth for {latest_st.get('financial_year')} "
                            f"is {growth_val}%. Base year: {latest_st.get('base_year', '2011-12')}. "
                            f"Source: {latest_st.get('source_name', 'State Directorate of Economics and Statistics')}."
                        ),
                        "source_name": str(latest_st.get("source_name", "State Directorate of Economics and Statistics")),
                        "source_url": str(latest_st.get("source_url", "https://mospi.gov.in")),
                        "observation_period": str(latest_st.get("financial_year")),
                        "publication_date": None,
                        "metadata": {
                            "state_code": state_code,
                            "state_name": latest_st.get("state_name"),
                            "financial_year": latest_st.get("financial_year"),
                            "growth_rate": growth_val,
                        },
                    })
            except Exception:
                pass

    query_terms = _tokens(query)
    feature_intent = any(term in lowered_query for term in (
        "feature", "platform", "module", "architecture", "methodology", "explain all",
        "how does", "how do", "repo rate", "policy rate", "schedule", "release calendar",
        "crr", "slr", "system", "arthasense", "what can"
    ))
    if feature_intent:
        for kb_item in SYSTEM_KNOWLEDGE_BASE:
            text = f"{kb_item['title']} {kb_item['content']}"
            kb_tokens = _tokens(text)
            if len(query_terms & kb_tokens) > 0:
                structured.append(kb_item)

    # Check for live web search, real-time indicators, and general knowledge retrieval
    live_web_intent = any(term in lowered_query for term in (
        "weather", "temperature", "exchange rate", "usd to inr", "dollar to rupee", "inr to usd",
        "news", "headline", "headlines", "today", "yesterday", "stock market", "sensex", "nifty",
        "cricket", "match", "science", "physics", "chemistry", "biology", "math", "calculus",
        "programming", "python", "code", "algorithm", "binary search", "sorting", "debug",
        "china", "united states", "usa", "global", "world", "who won", "what happened",
        "current affairs", "latest developments", "quantum", "photosynthesis", "einstein", "newton"
    )) or (not structured and not selected_indicator)

    if live_web_intent:
        try:
            from .web_search_service import retrieve_live_web_evidence
            live_items = await retrieve_live_web_evidence(query)
            structured.extend(live_items)
        except Exception:
            pass

    if source:
        source_text = source.lower()
        structured = [
            item for item in structured
            if source_text in str(item["source_name"]).lower()
            or source_text in str(item["source_url"]).lower()
        ]

    query_terms = _tokens(query)
    chunks = database.search_research_chunks(
        indicator_code=selected_indicator,
        source=source,
        start=start,
        end=end,
    )
    document_candidates: list[tuple[float, dict[str, Any]]] = []
    if chunks:
        try:
            query_embeddings = await embed_texts([query])
            query_embedding = query_embeddings[0] if query_embeddings else None
        except Exception:
            query_embedding = None

        for row in chunks:
            content = str(row["content"])
            lexical = len(query_terms & _tokens(f"{row['title']} {content}")) / max(len(query_terms), 1)
            raw_embedding = row["embedding"]
            embedding = _vector(raw_embedding) if query_embedding else []
            semantic = _cosine(query_embedding, embedding) if query_embedding else 0.0
            score = (0.7 * max(0.0, semantic) + 0.3 * lexical) if query_embedding else lexical
            metadata = _json_object(row["metadata"])
            document_candidates.append((score, {
                "id": f"document:{row['document_id']}:{row['chunk_index']}",
                "kind": "document",
                "title": f"{row['title']} (version {row['version']})",
                "content": content,
                "source_name": row["source_name"],
                "source_url": row["source_url"],
                "observation_period": None,
                "publication_date": row["publication_date"],
                "metadata": {
                    **metadata,
                    "document_id": str(row["document_id"]),
                    "version": row["version"],
                    "chunk_index": row["chunk_index"],
                },
                "_score": score,
            }))

    structured_scored: list[tuple[float, dict[str, Any]]] = []
    for item in structured:
        text = f"{item['title']} {item['content']}"
        score = len(query_terms & _tokens(text)) / max(len(query_terms), 1)
        if selected_indicator and item.get("metadata", {}).get("indicator_code") == selected_indicator:
            score += 1.0
        if "sector:" in str(item.get("id", "")):
            score += 3.5
        if item.get("metadata", {}).get("is_live_external"):
            score += 2.0
        if "china" in lowered_query and "china" in text.lower():
            score += 2.0
        structured_scored.append((score, item))
    structured_scored.sort(key=lambda pair: pair[0], reverse=True)

    # Prioritize items with positive relevance if available
    positive_structured = [pair for pair in structured_scored if pair[0] > 0.0]
    candidate_structured = positive_structured if positive_structured else (structured_scored if is_economic_query else [])

    documents = sorted(document_candidates, key=lambda pair: pair[0], reverse=True)
    evidence: list[dict[str, Any]] = []
    # Keep both authoritative source documents and structured observations when available.
    evidence.extend(item for _, item in candidate_structured[: max(1, limit - 3)])
    evidence.extend(item for _, item in documents[: min(3, limit)])
    if len(evidence) < limit:
        remainder = candidate_structured[max(1, limit - 3):]
        evidence.extend(item for _, item in remainder[: limit - len(evidence)])
    unique: list[dict[str, Any]] = []
    seen: set[str] = set()
    for item in evidence:
        item_id = str(item["id"])
        if item_id not in seen:
            seen.add(item_id)
            item.pop("_score", None)
            unique.append(item)
        if len(unique) == limit:
            break
    return unique
