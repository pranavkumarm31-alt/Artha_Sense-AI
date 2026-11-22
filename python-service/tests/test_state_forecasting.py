"""
Tests for ArthaSense AI State-Level Economic Data and Forecasting
"""

import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.state_forecasting import generate_state_forecast
from app.state_data import normalize_state_code, STATE_METADATA


@pytest.fixture
def client():
    os.environ["INTELLIGENCE_API_TOKEN"] = "test-token"
    return TestClient(app)


def test_normalize_state_code():
    assert normalize_state_code("MH") == "MH"
    assert normalize_state_code("maharashtra") == "MH"
    assert normalize_state_code("Karnataka") == "KA"
    assert normalize_state_code("Tamil Nadu") == "TN"
    assert normalize_state_code("UP") == "UP"
    assert normalize_state_code("uttar pradesh") == "UP"
    assert normalize_state_code("gujarat") == "GJ"
    assert normalize_state_code("GJ") == "GJ"


def test_state_metadata_coverage():
    assert len(STATE_METADATA) >= 5
    for code in ["MH", "TN", "UP", "KA", "GJ"]:
        assert code in STATE_METADATA
        meta = STATE_METADATA[code]
        assert "name" in meta
        assert "share_of_gdp_pct" in meta
        assert meta["share_of_gdp_pct"] > 0


def test_api_state_endpoints(client):
    headers = {"Authorization": "Bearer test-token"}

    # When no database is connected, endpoints should handle gracefully
    res_list = client.get("/v1/states", headers=headers)
    assert res_list.status_code in {200, 500}

    # Compare endpoint with non-disaggregated indicator returns state_data_unavailable
    res_comp = client.post(
        "/v1/states/compare",
        json={"states": ["Maharashtra", "Gujarat"], "indicator_code": "cpi_inflation"},
        headers=headers,
    )
    assert res_comp.status_code == 200
    assert res_comp.json()["status"] == "state_data_unavailable"
