from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timezone
from typing import Literal

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from statsmodels.tsa.seasonal import seasonal_decompose


DetectionMethod = Literal["zscore", "rolling", "isolation_forest", "seasonal_residual"]
Severity = Literal["low", "medium", "high"]


@dataclass(frozen=True)
class AnomalyPoint:
    observation_start: date
    observation_period: str
    actual_value: float
    expected_value: float
    expected_lower: float | None
    expected_upper: float | None
    absolute_deviation: float
    percentage_deviation: float | None
    anomaly_score: float
    severity: Severity
    detection_method: DetectionMethod
    model_version: str
    explanation: str
    source_key: str
    source_name: str
    source_url: str
    detected_at: datetime


def classify_severity(score: float, threshold: float, method: DetectionMethod) -> Severity:
    magnitude = abs(float(score))
    if method == "isolation_forest":
        if magnitude >= 0.15:
            return "high"
        if magnitude >= 0.08:
            return "medium"
        return "low"
    if magnitude >= threshold * 1.5:
        return "high"
    if magnitude >= threshold * 1.25:
        return "medium"
    return "low"


def zscore_detection(
    observations: list[dict[str, object]],
    threshold: float = 2.5,
    rolling_window: int | None = None,
    frequency: str = "monthly",
) -> list[AnomalyPoint]:
    values = np.asarray([float(row["value"]) for row in observations], dtype=float)
    if len(values) < 3:
        return []

    method: DetectionMethod = "rolling" if rolling_window else "zscore"
    # Frequency-aware window sizing
    effective_window = rolling_window
    if rolling_window and frequency == "quarterly" and rolling_window > 6:
        effective_window = 4

    detected: list[AnomalyPoint] = []
    for index, row in enumerate(observations):
        if effective_window:
            start = max(0, index - effective_window)
            baseline = values[start:index]
            if len(baseline) < max(3, effective_window // 2):
                continue
        else:
            baseline = values[:index]
            if len(baseline) < 3:
                continue

        expected = float(np.mean(baseline))
        std = float(np.std(baseline, ddof=1)) if len(baseline) >= 2 else 0.0
        actual = float(row["value"])
        if std <= 1e-12:
            continue
        score = (actual - expected) / std
        if abs(score) < threshold:
            continue
        deviation = actual - expected
        percentage = deviation / abs(expected) * 100.0 if expected != 0 else None
        lower = expected - threshold * std
        upper = expected + threshold * std

        detected.append(
            make_anomaly(
                row=row,
                expected=expected,
                expected_lower=lower,
                expected_upper=upper,
                deviation=deviation,
                percentage=percentage,
                score=score,
                method=method,
                severity=classify_severity(score, threshold, method),
                model_version="zscore-rolling-1.0" if rolling_window else "zscore-historical-1.0",
                explanation=(
                    f"Observed value differs from the "
                    f"{'rolling ' if rolling_window else 'historical '}baseline by "
                    f"{abs(score):.2f} standard deviations."
                ),
            )
        )
    return detected


def isolation_forest_detection(
    observations: list[dict[str, object]],
    contamination: float = 0.05,
    frequency: str = "monthly",
) -> list[AnomalyPoint]:
    min_obs = 8 if frequency == "quarterly" else 12
    if len(observations) < min_obs:
        return []

    values = np.asarray([float(row["value"]) for row in observations], dtype=float)
    rw = 4 if frequency == "quarterly" else 6

    features = []
    for index in range(len(values)):
        lag1 = values[index - 1] if index >= 1 else values[index]
        prior = values[max(0, index - rw):index]
        rolling_mean = float(np.mean(prior)) if len(prior) else float(values[index])
        rolling_std = float(np.std(prior, ddof=1)) if len(prior) >= 2 else 0.0
        features.append([values[index], lag1, rolling_mean, rolling_std])
    features_array = np.asarray(features, dtype=float)

    model = IsolationForest(
        n_estimators=100,
        contamination=contamination,
        random_state=42,
    )
    model.fit(features_array)
    raw_scores = -model.score_samples(features_array)
    predictions = model.predict(features_array)

    overall_mean = float(np.mean(values))
    overall_std = float(np.std(values, ddof=1)) if len(values) >= 2 else 1.0
    offset = float(-model.offset_)

    detected: list[AnomalyPoint] = []
    for index, (pred, score) in enumerate(zip(predictions, raw_scores)):
        if pred == -1:
            actual = values[index]
            prior = values[max(0, index - rw):index]
            expected = float(np.mean(prior)) if len(prior) >= 2 else overall_mean
            std_ref = (
                float(np.std(prior, ddof=1))
                if len(prior) >= 2 and np.std(prior, ddof=1) > 1e-6
                else overall_std
            )
            deviation = actual - expected
            percentage = deviation / abs(expected) * 100.0 if expected != 0 else None
            excess = score - offset
            severity = classify_severity(excess, 0.05, "isolation_forest")

            detected.append(
                make_anomaly(
                    row=observations[index],
                    expected=expected,
                    expected_lower=expected - 2.0 * std_ref,
                    expected_upper=expected + 2.0 * std_ref,
                    deviation=deviation,
                    percentage=percentage,
                    score=score,
                    method="isolation_forest",
                    severity=severity,
                    model_version="scikit-learn-isolation-forest-1.0",
                    explanation=(
                        f"Isolation Forest identified observation with anomaly score {score:.3f} "
                        f"(excess {excess:.3f} above decision offset {offset:.3f}) outside "
                        f"historical multi-feature distribution."
                    ),
                )
            )
    return detected


def seasonal_residual_detection(
    observations: list[dict[str, object]],
    frequency: Literal["monthly", "quarterly"],
    threshold: float = 2.5,
) -> list[AnomalyPoint]:
    period = 12 if frequency == "monthly" else 4
    if len(observations) < period * 2:
        return []

    dates = pd.DatetimeIndex([pd.Timestamp(row["observation_start"]) for row in observations])
    values = pd.Series(
        [float(row["value"]) for row in observations],
        index=dates,
        dtype=float,
    ).sort_index()
    try:
        decomposition = seasonal_decompose(
            values,
            model="additive",
            period=period,
            extrapolate_trend="period",
        )
    except (ValueError, FloatingPointError):
        return []

    residual = decomposition.resid.dropna()
    if len(residual) < 3:
        return []
    residual_std = float(residual.std(ddof=1))
    if residual_std <= 1e-12:
        return []
    residual_mean = float(residual.mean())

    detected: list[AnomalyPoint] = []
    by_date = {pd.Timestamp(row["observation_start"]): row for row in observations}
    for timestamp, residual_value in residual.items():
        score = (float(residual_value) - residual_mean) / residual_std
        if abs(score) < threshold:
            continue
        row = by_date.get(pd.Timestamp(timestamp))
        if row is None:
            continue
        baseline = float(decomposition.trend.loc[timestamp] + decomposition.seasonal.loc[timestamp])
        actual = float(row["value"])
        deviation = actual - baseline
        percentage = deviation / abs(baseline) * 100.0 if baseline != 0 else None
        lower = baseline - threshold * residual_std
        upper = baseline + threshold * residual_std

        detected.append(
            make_anomaly(
                row=row,
                expected=baseline,
                expected_lower=lower,
                expected_upper=upper,
                deviation=deviation,
                percentage=percentage,
                score=score,
                method="seasonal_residual",
                severity=classify_severity(score, threshold, "seasonal_residual"),
                model_version=f"statsmodels-seasonal-residual-{period}-period-1.0",
                explanation=(
                    f"Seasonal residual exceeds {threshold:.2f} standard deviations "
                    f"after additive trend and seasonal component removal."
                ),
            )
        )
    return detected


def build_detection_timeline(
    observations: list[dict[str, object]],
    frequency: Literal["monthly", "quarterly"],
    method: DetectionMethod,
    threshold: float = 2.5,
    rolling_window: int = 12,
    contamination: float = 0.05,
    detected_anomalies: list[AnomalyPoint] | None = None,
) -> list[dict[str, object]]:
    if not observations:
        return []

    anom_map: dict[str, AnomalyPoint] = {
        a.observation_period: a for a in (detected_anomalies or [])
    }
    values = np.asarray([float(r["value"]) for r in observations], dtype=float)
    timeline: list[dict[str, object]] = []

    if method == "seasonal_residual":
        period = 12 if frequency == "monthly" else 4
        if len(observations) >= period * 2:
            try:
                dates = pd.DatetimeIndex([pd.Timestamp(r["observation_start"]) for r in observations])
                series = pd.Series(values, index=dates).sort_index()
                decomp = seasonal_decompose(series, model="additive", period=period, extrapolate_trend="period")
                resid_std = float(decomp.resid.dropna().std(ddof=1)) if len(decomp.resid.dropna()) >= 2 else 0.0
                for r in observations:
                    ts = pd.Timestamp(r["observation_start"])
                    base = float(decomp.trend.loc[ts] + decomp.seasonal.loc[ts])
                    matched = anom_map.get(str(r["observation_period"]))
                    timeline.append({
                        "observation_period": str(r["observation_period"]),
                        "observation_start": r["observation_start"],
                        "actual_value": float(r["value"]),
                        "expected_value": base,
                        "expected_lower": base - threshold * resid_std if resid_std > 0 else base,
                        "expected_upper": base + threshold * resid_std if resid_std > 0 else base,
                        "is_anomaly": matched is not None,
                        "anomaly_score": matched.anomaly_score if matched else None,
                        "severity": matched.severity if matched else None,
                    })
                return timeline
            except Exception:
                pass

    eff_window = rolling_window
    if frequency == "quarterly" and rolling_window > 6:
        eff_window = 4

    overall_mean = float(np.mean(values))
    overall_std = float(np.std(values, ddof=1)) if len(values) >= 2 else 0.0

    for idx, r in enumerate(observations):
        actual = float(r["value"])
        matched = anom_map.get(str(r["observation_period"]))

        if method == "rolling":
            start = max(0, idx - eff_window)
            prior = values[start:idx]
            exp = float(np.mean(prior)) if len(prior) >= max(3, eff_window // 2) else actual
            std = float(np.std(prior, ddof=1)) if len(prior) >= 2 else 0.0
        elif method == "zscore":
            prior = values[:idx]
            exp = float(np.mean(prior)) if len(prior) >= 3 else actual
            std = float(np.std(prior, ddof=1)) if len(prior) >= 2 else 0.0
        else:  # isolation_forest
            rw = 4 if frequency == "quarterly" else 6
            prior = values[max(0, idx - rw):idx]
            exp = float(np.mean(prior)) if len(prior) >= 2 else overall_mean
            std = float(np.std(prior, ddof=1)) if len(prior) >= 2 and np.std(prior, ddof=1) > 1e-6 else overall_std

        lower = exp - (threshold if method != "isolation_forest" else 2.0) * std if std > 0 else exp
        upper = exp + (threshold if method != "isolation_forest" else 2.0) * std if std > 0 else exp

        timeline.append({
            "observation_period": str(r["observation_period"]),
            "observation_start": r["observation_start"],
            "actual_value": actual,
            "expected_value": exp,
            "expected_lower": lower,
            "expected_upper": upper,
            "is_anomaly": matched is not None,
            "anomaly_score": matched.anomaly_score if matched else None,
            "severity": matched.severity if matched else None,
        })
    return timeline


def make_anomaly(
    *,
    row: dict[str, object],
    expected: float,
    expected_lower: float | None = None,
    expected_upper: float | None = None,
    deviation: float,
    percentage: float | None,
    score: float,
    method: DetectionMethod,
    severity: Severity,
    model_version: str,
    explanation: str,
) -> AnomalyPoint:
    return AnomalyPoint(
        observation_start=(
            date.fromisoformat(str(row["observation_start"]))
            if isinstance(row["observation_start"], date)
            else pd.Timestamp(row["observation_start"]).date()
        ),
        observation_period=str(row["observation_period"]),
        actual_value=float(row["value"]),
        expected_value=expected,
        expected_lower=expected_lower,
        expected_upper=expected_upper,
        absolute_deviation=deviation,
        percentage_deviation=percentage,
        anomaly_score=score,
        severity=severity,
        detection_method=method,
        model_version=model_version,
        explanation=explanation,
        source_key=str(row["source_key"]),
        source_name=str(row["source_name"]),
        source_url=str(row["source_url"]),
        detected_at=datetime.now(timezone.utc),
    )
