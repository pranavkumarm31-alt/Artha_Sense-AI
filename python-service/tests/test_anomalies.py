from datetime import date
from types import SimpleNamespace

import pytest

from app.anomaly_detection import (
    classify_severity,
    isolation_forest_detection,
    seasonal_residual_detection,
    zscore_detection,
)
from app.main import detect_anomalies
from app.schemas import AnomalyDetectRequest


def observations(values: list[float], start_year: int = 2024) -> list[dict[str, object]]:
    return [
        {
            "observation_start": date(
                start_year + index // 12,
                index % 12 + 1,
                1,
            ),
            "observation_period": f"{index % 12 + 1}/{start_year + index // 12}",
            "value": value,
            "source_key": "wpi",
            "source_name": "Ministry of Statistics and Programme Implementation (MoSPI)",
            "source_url": "https://mcp.mospi.gov.in/",
        }
        for index, value in enumerate(values)
    ]


def test_zscore_detects_large_historical_deviation() -> None:
    rows = observations([100.0, 101.0, 99.0, 100.5, 100.0, 150.0])
    detected = zscore_detection(rows, threshold=2.0)
    assert any(item.observation_period == "6/2024" for item in detected)

def test_historical_zscore_uses_only_prior_observations() -> None:
    rows = observations([100.0, 101.0, 99.0, 150.0, 100.0, 100.0, 100.0])
    detected = zscore_detection(rows, threshold=2.5)

    assert any(item.observation_period == "4/2024" for item in detected)


def test_gva_anomaly_detection_reads_and_persists_storage_metric_code(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    history = [
        SimpleNamespace(
            observation_start=date(2024, index + 1, 1),
            observation_period=f"{index + 1}/2024",
            value=value,
            source_key="nas",
            source_name="MoSPI",
            source_url="https://mcp.mospi.gov.in/",
            name="Agriculture GVA growth",
        )
        for index, value in enumerate([100.0, 101.0, 99.0, 150.0, 100.0, 100.0, 100.0])
    ]
    queried_codes: list[str] = []
    persisted_codes: list[str] = []

    def fake_history(metric_code, *_args, **_kwargs):
        queried_codes.append(metric_code)
        return history

    def fake_persist(_anomalies, *, indicator_code, **_kwargs):
        persisted_codes.append(indicator_code)
        return 1

    monkeypatch.setattr("app.main.database.get_history_range", fake_history)
    monkeypatch.setattr("app.main.database.persist_anomalies", fake_persist)

    result = detect_anomalies(
        AnomalyDetectRequest(
            indicator_code="gva_agriculture",
            methods=["zscore"],
            threshold=2.5,
            persist=True,
        )
    )

    assert queried_codes == ["gva_agriculture_growth"]
    assert persisted_codes == ["gva_agriculture_growth"]
    assert result.detected_count == 1
    assert result.anomalies[0].indicator_code == "gva_agriculture"


def test_zero_standard_deviation_is_ignored() -> None:
    assert zscore_detection(observations([5.0] * 6), threshold=2.0) == []


def test_rolling_zscore_requires_prior_window() -> None:
    rows = observations([90.0, 100.0, 110.0, 95.0, 105.0, 150.0])
    detected = zscore_detection(rows, threshold=2.0, rolling_window=3)
    assert len(detected) >= 1


def test_isolation_forest_requires_sufficient_history() -> None:
    assert isolation_forest_detection(observations([100.0] * 10), contamination=0.05) == []
    detected = isolation_forest_detection(
        observations([100.0 + (index % 5) for index in range(40)] + [180.0]),
        contamination=0.05,
    )
    assert isinstance(detected, list)


def test_seasonal_residual_requires_three_cycles() -> None:
    short = observations([100.0 + (index % 12) for index in range(24)])
    assert seasonal_residual_detection(short, "monthly", threshold=2.5) == []

    long = observations(
        [100.0 + (index % 12) * 2 + (180.0 if index == 35 else 0.0) for index in range(36)]
    )
    detected = seasonal_residual_detection(long, "monthly", threshold=2.0)
    assert isinstance(detected, list)


@pytest.mark.parametrize(
    ("score", "severity"),
    [
        (2.6, "low"),
        (3.2, "medium"),
        (4.0, "high"),
    ],
)
def test_severity_thresholds(score: float, severity: str) -> None:
    assert classify_severity(score, 2.5, "zscore") == severity


def test_quarterly_gdp_isolation_forest_and_seasonal_residual() -> None:
    # 14 quarters of observations with an anomaly in Q1
    quarter_vals = [13.4, 5.9, 4.8, 6.8, 9.6, 9.3, 9.5, 8.3, 6.5, 5.6, 6.3, 7.3, 7.8, 8.2]
    rows = [
        {
            "observation_start": date(2022 + i // 4, (i % 4) * 3 + 1, 1),
            "observation_period": f"Q{i % 4 + 1} FY {2022 + i // 4}",
            "value": val,
            "source_key": "gdp",
            "source_name": "MoSPI",
            "source_url": "https://mcp.mospi.gov.in/",
        }
        for i, val in enumerate(quarter_vals)
    ]
    # Isolation forest should run on 14 quarterly observations without error
    iso = isolation_forest_detection(rows, contamination=0.10, frequency="quarterly")
    assert isinstance(iso, list)
    assert all(a.expected_lower is not None and a.expected_upper is not None for a in iso)

    # Seasonal residual should run on 14 quarterly observations (>= 8 required)
    seas = seasonal_residual_detection(rows, frequency="quarterly", threshold=2.0)
    assert isinstance(seas, list)
    if seas:
        assert seas[0].expected_lower is not None
        assert seas[0].expected_upper is not None

