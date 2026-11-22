import os
import uuid
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.decision_support import (
    simulate_economic_impact,
    sensitivity_analysis,
    sector_risk_assessment,
    state_comparison,
)


@pytest.fixture
def client():
    os.environ["INTELLIGENCE_API_TOKEN"] = "test-token"
    return TestClient(app)


def test_simulate_economic_impact_returns_hypothetical_flag():
    assumptions = {
        "gdp_growth_change": 1.0,
        "cpi_inflation_change": -0.5,
        "wpi_inflation_change": -0.5,
        "iip_growth_change": 1.0,
        "interest_rate_change": 0.0,
    }
    result = simulate_economic_impact(assumptions)
    assert "impacts" in result
    assert "methodology" in result
    assert "caveats" in result
    assert len(result["impacts"]) == 4

    for impact in result["impacts"]:
        assert impact["is_hypothetical"] is True
        assert impact["indicator_code"] in {
            "gdp_real_growth",
            "cpi_inflation",
            "wpi_inflation",
            "iip_growth",
        }
        assert impact["direction"] in {"increase", "decrease", "unchanged"}


def test_sensitivity_analysis_valid_indicator():
    result = sensitivity_analysis("gdp_real_growth", 1.0)
    assert result["input_indicator"] == "gdp_real_growth"
    assert result["input_change"] == 1.0
    assert len(result["affected_indicators"]) == 3
    assert result["status"] in {"success", "insufficient_data", "partial"}
    for imp in result["affected_indicators"]:
        assert imp["is_hypothetical"] is True


def test_sensitivity_analysis_invalid_indicator():
    with pytest.raises(ValueError, match="Unknown indicator code"):
        sensitivity_analysis("non_existent_indicator", 1.0)


def test_sector_risk_assessment_covers_all_sectors():
    result = sector_risk_assessment()
    assert "sectors" in result
    assert len(result["sectors"]) == 6
    sector_names = {s["sector"] for s in result["sectors"]}
    assert sector_names == {
        "Agriculture",
        "Manufacturing",
        "Infrastructure",
        "Services",
        "Energy",
        "Banking and Finance",
    }
    for s in result["sectors"]:
        assert s["risk_severity"] in {"low", "medium", "high", "data_unavailable"}
        assert len(s["supporting_indicators"]) > 0


def test_state_comparison_explicit_unavailable():
    result = state_comparison(["Maharashtra", "Gujarat"], "cpi_inflation")
    assert result["status"] == "state_data_unavailable"
    assert "State-level disaggregated observations" in result["message"]
    assert result["state_data"] is None


def test_api_simulate_auth_and_execution(client):
    headers = {"Authorization": "Bearer test-token", "X-Research-Owner": str(uuid.uuid4())}
    payload = {
        "assumptions": {
            "gdp_growth_change": 1.5,
            "cpi_inflation_change": -0.8,
            "wpi_inflation_change": -0.8,
            "iip_growth_change": 1.2,
            "interest_rate_change": -0.25,
        }
    }
    # Unauthenticated
    unauth = client.post("/v1/scenarios/simulate", json=payload)
    assert unauth.status_code == 401

    # Authenticated
    response = client.post("/v1/scenarios/simulate", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data["impacts"]) == 4
    for imp in data["impacts"]:
        assert imp["is_hypothetical"] is True


def test_api_sensitivity(client):
    headers = {"Authorization": "Bearer test-token"}
    payload = {"indicator_code": "cpi_inflation", "change_amount": 1.0}
    response = client.post("/v1/sensitivity", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["input_indicator"] == "cpi_inflation"
    assert len(data["affected_indicators"]) == 3


def test_api_sectors_risk(client):
    headers = {"Authorization": "Bearer test-token"}
    response = client.get("/v1/sectors/risk", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data["sectors"]) == 6


def test_api_states_compare(client):
    headers = {"Authorization": "Bearer test-token"}
    payload = {"states": ["Karnataka", "Tamil Nadu"], "indicator_code": "gdp_real_growth"}
    response = client.post("/v1/states/compare", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ("available", "state_data_unavailable")


def test_api_intelligence_overview(client):
    headers = {"Authorization": "Bearer test-token"}
    response = client.get("/v1/intelligence/overview", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "indicators" in data
    assert "rbi_policy_rate" in data
    assert data["rbi_policy_rate"] == 6.50
    assert "overall_macro_health" in data
    assert data["overall_macro_health"] in {"resilient", "moderate", "fragile", "uncertain"}
    assert "health_summary" in data
    assert "freshness_notice" in data
    assert len(data["indicators"]) == 4


def test_api_intelligence_risks(client):
    headers = {"Authorization": "Bearer test-token"}
    response = client.get("/v1/intelligence/risks", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "risks" in data
    assert "total_detected" in data
    assert "high_severity_count" in data
    assert "methodology" in data
    assert isinstance(data["risks"], list)
    for risk in data["risks"]:
        assert risk["severity"] in {"low", "medium", "high"}
        assert risk["category"] in {"inflation", "growth", "industrial", "divergence", "anomaly", "structural"}


def test_api_intelligence_predictive(client):
    headers = {"Authorization": "Bearer test-token"}
    response = client.get("/v1/intelligence/predictive", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "forecasts" in data
    assert "methodology" in data
    assert "disclaimer" in data


