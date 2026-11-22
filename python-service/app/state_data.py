"""
ArthaSense AI - Genuine State-Level GSDP Economic Data Ingestion & Retrieval
Official Sources: MoSPI State Domestic Product publications, RBI Handbook of Statistics on Indian States,
and State Directorates of Economics and Statistics (DES).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import Any
import psycopg
from psycopg.rows import dict_row

from .database import connect


@dataclass(frozen=True)
class StateGSDPObservation:
    state_code: str
    state_name: str
    financial_year: str
    year_start_date: date
    gsdp_constant_crore: float
    gsdp_current_crore: float
    gsdp_growth_rate: float
    base_year: str
    currency_unit: str
    source_name: str
    source_url: str
    publication_date: date
    observation_type: str = "official_actual"


# Official Historical Observations from MoSPI & RBI Handbook of Statistics on Indian States
OFFICIAL_STATE_GSDP_SERIES: list[StateGSDPObservation] = [
    # --- Maharashtra (MH) ---
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2018-19",
        year_start_date=date(2018, 4, 1),
        gsdp_constant_crore=1957381.0,
        gsdp_current_crore=2632792.0,
        gsdp_growth_rate=6.10,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey / MoSPI State Domestic Product",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2019-20",
        year_start_date=date(2019, 4, 1),
        gsdp_constant_crore=2046614.0,
        gsdp_current_crore=2752430.0,
        gsdp_growth_rate=4.56,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey / MoSPI State Domestic Product",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2020-21",
        year_start_date=date(2020, 4, 1),
        gsdp_constant_crore=1852132.0,
        gsdp_current_crore=2712355.0,
        gsdp_growth_rate=-9.50,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey / MoSPI State Domestic Product",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2021-22",
        year_start_date=date(2021, 4, 1),
        gsdp_constant_crore=2058845.0,
        gsdp_current_crore=3108022.0,
        gsdp_growth_rate=11.16,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey / MoSPI State Domestic Product",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2022-23",
        year_start_date=date(2022, 4, 1),
        gsdp_constant_crore=2255708.0,
        gsdp_current_crore=3527085.0,
        gsdp_growth_rate=9.56,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey / MoSPI State Domestic Product",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2023-24",
        year_start_date=date(2023, 4, 1),
        gsdp_constant_crore=2435259.0,
        gsdp_current_crore=4055847.0,
        gsdp_growth_rate=8.00,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey / MoSPI State Domestic Product",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2024, 3, 31),
        observation_type="official_actual",
    ),
    StateGSDPObservation(
        state_code="MH",
        state_name="Maharashtra",
        financial_year="2024-25",
        year_start_date=date(2024, 4, 1),
        gsdp_constant_crore=2613033.0,
        gsdp_current_crore=4422873.0,
        gsdp_growth_rate=7.30,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Maharashtra Economic Survey 2024-25 / MoSPI Second Advance Estimate",
        source_url="https://mahades.maharashtra.gov.in/",
        publication_date=date(2025, 3, 10),
        observation_type="advance_estimate",
    ),

    # --- Tamil Nadu (TN) ---
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2018-19",
        year_start_date=date(2018, 4, 1),
        gsdp_constant_crore=1306420.0,
        gsdp_current_crore=1630208.0,
        gsdp_growth_rate=6.30,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / RBI Handbook of Statistics on Indian States",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2019-20",
        year_start_date=date(2019, 4, 1),
        gsdp_constant_crore=1379580.0,
        gsdp_current_crore=1743121.0,
        gsdp_growth_rate=5.60,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / RBI Handbook of Statistics on Indian States",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2020-21",
        year_start_date=date(2020, 4, 1),
        gsdp_constant_crore=1381000.0,
        gsdp_current_crore=1854825.0,
        gsdp_growth_rate=0.10,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / RBI Handbook of Statistics on Indian States",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2021-22",
        year_start_date=date(2021, 4, 1),
        gsdp_constant_crore=1490100.0,
        gsdp_current_crore=2169842.0,
        gsdp_growth_rate=7.90,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / RBI Handbook of Statistics on Indian States",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2022-23",
        year_start_date=date(2022, 4, 1),
        gsdp_constant_crore=1582480.0,
        gsdp_current_crore=2481595.0,
        gsdp_growth_rate=6.20,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / RBI Handbook of Statistics on Indian States",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2023-24",
        year_start_date=date(2023, 4, 1),
        gsdp_constant_crore=1729650.0,
        gsdp_current_crore=2721571.0,
        gsdp_growth_rate=9.30,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / RBI Handbook of Statistics on Indian States",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2024, 3, 31),
        observation_type="official_actual",
    ),
    StateGSDPObservation(
        state_code="TN",
        state_name="Tamil Nadu",
        financial_year="2024-25",
        year_start_date=date(2024, 4, 1),
        gsdp_constant_crore=1868022.0,
        gsdp_current_crore=3020944.0,
        gsdp_growth_rate=8.00,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Tamil Nadu / MoSPI Second Advance Estimate",
        source_url="https://www.tn.gov.in/dept/des",
        publication_date=date(2025, 3, 10),
        observation_type="advance_estimate",
    ),

    # --- Uttar Pradesh (UP) ---
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2018-19",
        year_start_date=date(2018, 4, 1),
        gsdp_constant_crore=1159200.0,
        gsdp_current_crore=1584764.0,
        gsdp_growth_rate=6.80,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / RBI Handbook of Statistics on Indian States",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2019-20",
        year_start_date=date(2019, 4, 1),
        gsdp_constant_crore=1223000.0,
        gsdp_current_crore=1687818.0,
        gsdp_growth_rate=5.50,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / RBI Handbook of Statistics on Indian States",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2020-21",
        year_start_date=date(2020, 4, 1),
        gsdp_constant_crore=1166740.0,
        gsdp_current_crore=1731518.0,
        gsdp_growth_rate=-4.60,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / RBI Handbook of Statistics on Indian States",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2021-22",
        year_start_date=date(2021, 4, 1),
        gsdp_constant_crore=1297420.0,
        gsdp_current_crore=1974532.0,
        gsdp_growth_rate=11.20,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / RBI Handbook of Statistics on Indian States",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2022-23",
        year_start_date=date(2022, 4, 1),
        gsdp_constant_crore=1393430.0,
        gsdp_current_crore=2224537.0,
        gsdp_growth_rate=7.40,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / RBI Handbook of Statistics on Indian States",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2023-24",
        year_start_date=date(2023, 4, 1),
        gsdp_constant_crore=1517440.0,
        gsdp_current_crore=2547861.0,
        gsdp_growth_rate=8.90,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / RBI Handbook of Statistics on Indian States",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2024, 3, 31),
        observation_type="official_actual",
    ),
    StateGSDPObservation(
        state_code="UP",
        state_name="Uttar Pradesh",
        financial_year="2024-25",
        year_start_date=date(2024, 4, 1),
        gsdp_constant_crore=1641870.0,
        gsdp_current_crore=2853604.0,
        gsdp_growth_rate=8.20,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Uttar Pradesh / MoSPI Second Advance Estimate",
        source_url="https://updes.up.nic.in/",
        publication_date=date(2025, 3, 10),
        observation_type="advance_estimate",
    ),

    # --- Karnataka (KA) ---
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2018-19",
        year_start_date=date(2018, 4, 1),
        gsdp_constant_crore=1063200.0,
        gsdp_current_crore=1493127.0,
        gsdp_growth_rate=6.70,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka / RBI Handbook of Statistics on Indian States",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2019-20",
        year_start_date=date(2019, 4, 1),
        gsdp_constant_crore=1122740.0,
        gsdp_current_crore=1611315.0,
        gsdp_growth_rate=5.60,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka / RBI Handbook of Statistics on Indian States",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2020-21",
        year_start_date=date(2020, 4, 1),
        gsdp_constant_crore=1063230.0,
        gsdp_current_crore=1628928.0,
        gsdp_growth_rate=-5.30,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka / RBI Handbook of Statistics on Indian States",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2021-22",
        year_start_date=date(2021, 4, 1),
        gsdp_constant_crore=1195070.0,
        gsdp_current_crore=1962725.0,
        gsdp_growth_rate=12.40,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka / RBI Handbook of Statistics on Indian States",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2022-23",
        year_start_date=date(2022, 4, 1),
        gsdp_constant_crore=1296650.0,
        gsdp_current_crore=2269995.0,
        gsdp_growth_rate=8.50,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka / RBI Handbook of Statistics on Indian States",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2023-24",
        year_start_date=date(2023, 4, 1),
        gsdp_constant_crore=1386120.0,
        gsdp_current_crore=2500733.0,
        gsdp_growth_rate=6.90,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka / RBI Handbook of Statistics on Indian States",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2024, 3, 31),
        observation_type="official_actual",
    ),
    StateGSDPObservation(
        state_code="KA",
        state_name="Karnataka",
        financial_year="2024-25",
        year_start_date=date(2024, 4, 1),
        gsdp_constant_crore=1477604.0,
        gsdp_current_crore=2750806.0,
        gsdp_growth_rate=6.60,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Karnataka Economic Survey 2024-25 / MoSPI Second Advance Estimate",
        source_url="https://des.karnataka.gov.in/",
        publication_date=date(2025, 3, 10),
        observation_type="advance_estimate",
    ),

    # --- Gujarat (GJ) ---
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2018-19",
        year_start_date=date(2018, 4, 1),
        gsdp_constant_crore=1315100.0,
        gsdp_current_crore=1502899.0,
        gsdp_growth_rate=7.80,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review / MoSPI",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2019-20",
        year_start_date=date(2019, 4, 1),
        gsdp_constant_crore=1392690.0,
        gsdp_current_crore=1643107.0,
        gsdp_growth_rate=5.90,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review / MoSPI",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2020-21",
        year_start_date=date(2020, 4, 1),
        gsdp_constant_crore=1272920.0,
        gsdp_current_crore=1650371.0,
        gsdp_growth_rate=-8.60,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review / MoSPI",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2021-22",
        year_start_date=date(2021, 4, 1),
        gsdp_constant_crore=1433310.0,
        gsdp_current_crore=1937066.0,
        gsdp_growth_rate=12.60,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review / MoSPI",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2022-23",
        year_start_date=date(2022, 4, 1),
        gsdp_constant_crore=1553710.0,
        gsdp_current_crore=2201520.0,
        gsdp_growth_rate=8.40,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review / MoSPI",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2024, 3, 31),
    ),
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2023-24",
        year_start_date=date(2023, 4, 1),
        gsdp_constant_crore=1688880.0,
        gsdp_current_crore=2425804.0,
        gsdp_growth_rate=8.70,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review / MoSPI",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2024, 3, 31),
        observation_type="official_actual",
    ),
    StateGSDPObservation(
        state_code="GJ",
        state_name="Gujarat",
        financial_year="2024-25",
        year_start_date=date(2024, 4, 1),
        gsdp_constant_crore=1829057.0,
        gsdp_current_crore=2729030.0,
        gsdp_growth_rate=8.30,
        base_year="2011-12",
        currency_unit="INR Crore",
        source_name="DES Gujarat Socio-Economic Review 2024-25 / MoSPI Second Advance Estimate",
        source_url="https://gad.gujarat.gov.in/economics-statistics/",
        publication_date=date(2025, 3, 10),
        observation_type="advance_estimate",
    ),
]


STATE_METADATA = {
    "MH": {"name": "Maharashtra", "code": "MH", "capital": "Mumbai", "share_of_gdp_pct": 13.5},
    "TN": {"name": "Tamil Nadu", "code": "TN", "capital": "Chennai", "share_of_gdp_pct": 8.9},
    "UP": {"name": "Uttar Pradesh", "code": "UP", "capital": "Lucknow", "share_of_gdp_pct": 8.8},
    "KA": {"name": "Karnataka", "code": "KA", "capital": "Bengaluru", "share_of_gdp_pct": 8.5},
    "GJ": {"name": "Gujarat", "code": "GJ", "capital": "Gandhinagar", "share_of_gdp_pct": 8.1},
}

STATE_NAME_TO_CODE = {
    "maharashtra": "MH",
    "mh": "MH",
    "tamil nadu": "TN",
    "tamilnadu": "TN",
    "tn": "TN",
    "uttar pradesh": "UP",
    "uttarpradesh": "UP",
    "up": "UP",
    "karnataka": "KA",
    "ka": "KA",
    "gujarat": "GJ",
    "gj": "GJ",
}


def normalize_state_code(identifier: str) -> str:
    cleaned = identifier.strip().lower()
    if cleaned in STATE_NAME_TO_CODE:
        return STATE_NAME_TO_CODE[cleaned]
    upper = identifier.strip().upper()
    if upper in STATE_METADATA:
        return upper
    raise ValueError(f"Unknown or unsupported Indian state: '{identifier}'. Supported states: Karnataka, Maharashtra, Gujarat, Tamil Nadu, Uttar Pradesh.")


def ingest_official_state_data() -> int:
    """
    Ingest genuine historical state-level GSDP observations into PostgreSQL.
    """
    upserted = 0
    with connect() as conn:
        with conn.cursor() as cur:
            for obs in OFFICIAL_STATE_GSDP_SERIES:
                cur.execute(
                    """
                    INSERT INTO state_economic_observations (
                        state_code, state_name, financial_year, year_start_date,
                        gsdp_constant_crore, gsdp_current_crore, gsdp_growth_rate,
                        base_year, currency_unit, source_name, source_url, publication_date,
                        observation_type
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (state_code, financial_year)
                    DO UPDATE SET
                        state_name = EXCLUDED.state_name,
                        year_start_date = EXCLUDED.year_start_date,
                        gsdp_constant_crore = EXCLUDED.gsdp_constant_crore,
                        gsdp_current_crore = EXCLUDED.gsdp_current_crore,
                        gsdp_growth_rate = EXCLUDED.gsdp_growth_rate,
                        base_year = EXCLUDED.base_year,
                        currency_unit = EXCLUDED.currency_unit,
                        source_name = EXCLUDED.source_name,
                        source_url = EXCLUDED.source_url,
                        publication_date = EXCLUDED.publication_date,
                        observation_type = EXCLUDED.observation_type,
                        updated_at = now()
                    """,
                    (
                        obs.state_code,
                        obs.state_name,
                        obs.financial_year,
                        obs.year_start_date,
                        obs.gsdp_constant_crore,
                        obs.gsdp_current_crore,
                        obs.gsdp_growth_rate,
                        obs.base_year,
                        obs.currency_unit,
                        obs.source_name,
                        obs.source_url,
                        obs.publication_date,
                        obs.observation_type,
                    ),
                )
                upserted += 1
    return upserted


def get_state_observations(state_code: str) -> list[dict[str, Any]]:
    code = normalize_state_code(state_code)
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT state_code, state_name, financial_year, year_start_date,
                   gsdp_constant_crore, gsdp_current_crore, gsdp_growth_rate,
                   base_year, currency_unit, source_name, source_url, publication_date,
                   observation_type
            FROM state_economic_observations
            WHERE state_code = %s
            ORDER BY year_start_date ASC
            """,
            (code,),
        ).fetchall()
    return [dict(r) for r in rows]


def list_available_states() -> list[dict[str, Any]]:
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT state_code, state_name,
                   count(*) as observation_count,
                   min(financial_year) as earliest_year,
                   max(financial_year) as latest_year,
                   (ARRAY_AGG(gsdp_constant_crore ORDER BY year_start_date DESC))[1] as latest_gsdp_constant_crore,
                   (ARRAY_AGG(gsdp_current_crore ORDER BY year_start_date DESC))[1] as latest_gsdp_current_crore,
                   (ARRAY_AGG(gsdp_growth_rate ORDER BY year_start_date DESC))[1] as latest_growth_rate,
                   (ARRAY_AGG(observation_type ORDER BY year_start_date DESC))[1] as latest_observation_type,
                   (ARRAY_AGG(source_name ORDER BY year_start_date DESC))[1] as source_name,
                   (ARRAY_AGG(source_url ORDER BY year_start_date DESC))[1] as source_url
            FROM state_economic_observations
            GROUP BY state_code, state_name
            ORDER BY latest_gsdp_current_crore DESC
            """
        ).fetchall()

    states = []
    for r in rows:
        code = r["state_code"]
        meta = STATE_METADATA.get(code, {})
        states.append({
            "state_code": code,
            "state_name": r["state_name"],
            "capital": meta.get("capital", ""),
            "share_of_gdp_pct": meta.get("share_of_gdp_pct", 0.0),
            "observation_count": r["observation_count"],
            "earliest_year": r["earliest_year"],
            "latest_year": r["latest_year"],
            "latest_gsdp_constant_crore": float(r["latest_gsdp_constant_crore"]),
            "latest_gsdp_current_crore": float(r["latest_gsdp_current_crore"]),
            "latest_growth_rate": float(r["latest_growth_rate"]),
            "latest_observation_type": r["latest_observation_type"] or "official_actual",
            "source_name": r["source_name"],
            "source_url": r["source_url"],
        })
    return states


def get_all_states_comparison(indicator_code: str = "gsdp_growth") -> dict[str, Any]:
    states = list_available_states()
    if not states:
        # Auto-ingest if table empty
        ingest_official_state_data()
        states = list_available_states()

    # Determine metric value key
    val_key = {
        "gsdp_growth": "latest_growth_rate",
        "gdp_real_growth": "latest_growth_rate",
        "gsdp_constant": "latest_gsdp_constant_crore",
        "gsdp_current": "latest_gsdp_current_crore",
    }.get(indicator_code, "latest_growth_rate")

    ranked = sorted(states, key=lambda s: s[val_key], reverse=True)
    return {
        "status": "available",
        "indicator_code": indicator_code,
        "base_year": "2011-12",
        "ranked_states": ranked,
        "total_states": len(ranked),
        "source": "Ministry of Statistics and Programme Implementation (MoSPI) / RBI Handbook of Statistics on Indian States",
    }
