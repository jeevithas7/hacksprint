"""Automated integration tests for ML, Impact Engine, FastAPI endpoints, and PDF generation."""

import sys
from pathlib import Path
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.impact_engine import compute_impact_score
from backend.main import app


def test_zone_a_outranks_zone_b_same_risk():
    """Verify Section 7 core scenario: equal High Risk, Zone A (5,000 + Blocked) > Zone B (500 + Accessible)."""
    zone_a = compute_impact_score(
        risk_level="High Risk",
        population_at_risk=5000,
        vulnerable_population=1350,
        road_accessibility="Blocked",
        hospitals_count=2,
        schools_count=3,
        infrastructure_criticality=9.0,
    )
    zone_b = compute_impact_score(
        risk_level="High Risk",
        population_at_risk=500,
        vulnerable_population=75,
        road_accessibility="Accessible",
        hospitals_count=0,
        schools_count=1,
        infrastructure_criticality=3.5,
    )
    assert zone_a["impact_score"] > zone_b["impact_score"]
    assert zone_a["impact_score"] - zone_b["impact_score"] >= 25.0


def test_api_end_to_end():
    with TestClient(app) as client:
        # Health
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["model_loaded"] is True

        # Reset demo data and inspect Zone A vs Zone B in DB ranking
        reset_res = client.post("/api/demo/reset")
        assert reset_res.status_code == 200

        zones_res = client.get("/api/zones")
        assert zones_res.status_code == 200
        zones = zones_res.json()["zones"]
        assert len(zones) >= 12

        zone_a = next(z for z in zones if z["zone_code"] == "ZONE-A")
        zone_b = next(z for z in zones if z["zone_code"] == "ZONE-B")
        assert zone_a["risk_level"] == "High Risk"
        assert zone_b["risk_level"] == "High Risk"
        assert zone_a["priority_rank"] < zone_b["priority_rank"]

        # Dashboard
        dash = client.get("/api/dashboard")
        assert dash.status_code == 200
        assert dash.json()["summary"]["total_monitored_areas"] == len(zones)

        # Prediction endpoint (preview mode without mutating DB)
        pred = client.post(
            "/api/predict",
            json={
                "zone_name": "Pytest Validation Sector",
                "rainfall_intensity_mm_hr": 135,
                "water_level_m": 8.7,
                "historical_7day_rainfall_mm": 320,
                "geo_vulnerability_score": 9.1,
                "drainage_condition": "Saturated",
                "soil_moisture_pct": 92,
                "population_at_risk": 4500,
                "vulnerable_population": 1100,
                "road_accessibility": "Blocked",
                "hospitals_count": 2,
                "schools_count": 2,
                "infrastructure_criticality": 8.0,
                "save_to_monitored": False,
            },
        )
        assert pred.status_code == 200
        body = pred.json()
        assert body["prediction"]["risk_level"] in ("High Risk", "Severe Risk")
        assert body["impact_assessment"]["impact_score"] > 70
        assert len(body["recommendations"]) >= 3

        # Model metrics
        metrics = client.get("/api/model/metrics")
        assert metrics.status_code == 200
        assert metrics.json()["accuracy"] > 0.8

        # PDF Report generation
        pdf = client.get("/api/reports/pdf")
        assert pdf.status_code == 200
        assert pdf.headers["content-type"] == "application/pdf"
        assert pdf.content.startswith(b"%PDF")
