"""
FastAPI Backend for AI-Based Flood Intelligence and Early Emergency Response System
----------------------------------------------------------------------------------
Exposes REST API endpoints for:
- Dashboard KPIs & risk distribution
- ML Flood Risk Prediction & Impact Assessment
- Impact-based Priority Ranking
- Monitored Zones CRUD & Scenario Reset
- Alerts Management
- Downloadable PDF Situational Reports
- Model Evaluation Metrics
"""

import json
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Literal, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

from backend.config import ALLOWED_ORIGINS, APP_NAME
from backend.database import (
    acknowledge_alert,
    get_db_connection,
    get_zone_by_code,
    list_alerts,
    list_recent_predictions,
    list_zones,
    recalculate_all_priorities,
    seed_database,
)
from backend.impact_engine import compute_impact_score, generate_recommendations
from backend.ml_service import ml_service
from backend.pdf_report import build_flood_pdf_report


class PredictionRequest(BaseModel):
    zone_code: Optional[str] = Field(default=None, description="Existing zone code to update, or blank for a new/ad-hoc zone")
    zone_name: str = Field(..., min_length=2, max_length=120)
    district: str = Field(default="Custom Assessment Basin", max_length=80)
    latitude: float = Field(default=13.045, ge=-90, le=90)
    longitude: float = Field(default=80.235, ge=-180, le=180)

    # Flood Risk Prediction Inputs
    rainfall_intensity_mm_hr: float = Field(..., ge=0, le=300)
    water_level_m: float = Field(..., ge=0, le=25)
    historical_7day_rainfall_mm: float = Field(..., ge=0, le=1000)
    geo_vulnerability_score: float = Field(..., ge=1, le=10)
    drainage_condition: Literal["Good", "Moderate", "Poor", "Saturated"]
    soil_moisture_pct: float = Field(default=72.0, ge=0, le=100)

    # Impact Assessment Inputs
    population_at_risk: int = Field(..., ge=0, le=5000000)
    vulnerable_population: int = Field(default=0, ge=0, le=5000000)
    road_accessibility: Literal["Accessible", "Partially Blocked", "Blocked"]
    hospitals_count: int = Field(default=1, ge=0, le=100)
    schools_count: int = Field(default=2, ge=0, le=200)
    critical_infrastructure: str = Field(default="Local Power & Water Utilities", max_length=160)
    infrastructure_criticality: float = Field(default=6.0, ge=0, le=10)
    alternative_route: str = Field(default="Nearest Elevated Arterial Corridor", max_length=160)

    save_to_monitored: bool = Field(
        default=False,
        description="If true, creates or updates the monitored zone in SQLite and re-ranks all zones",
    )


def _compute_dashboard_summary(zones: List[Dict[str, Any]], alerts: List[Dict[str, Any]]) -> Dict[str, Any]:
    total_areas = len(zones)
    high_risk_areas = sum(1 for z in zones if z["risk_level"] in ("High Risk", "Severe Risk"))
    severe_areas = sum(1 for z in zones if z["risk_level"] == "Severe Risk")
    population_affected = sum(
        int(z["population_at_risk"]) for z in zones if z["risk_level"] in ("Moderate Risk", "High Risk", "Severe Risk")
    )
    vulnerable_affected = sum(
        int(z["vulnerable_population"]) for z in zones if z["risk_level"] in ("Moderate Risk", "High Risk", "Severe Risk")
    )
    immediate_assistance_areas = sum(
        1 for z in zones if z["priority_tier"] in ("Critical", "High") or z["impact_score"] >= 60.0
    )

    risk_distribution = {
        "Low Risk": sum(1 for z in zones if z["risk_level"] == "Low Risk"),
        "Moderate Risk": sum(1 for z in zones if z["risk_level"] == "Moderate Risk"),
        "High Risk": sum(1 for z in zones if z["risk_level"] == "High Risk"),
        "Severe Risk": sum(1 for z in zones if z["risk_level"] == "Severe Risk"),
    }

    road_distribution = {
        "Accessible": sum(1 for z in zones if z["road_accessibility"] == "Accessible"),
        "Partially Blocked": sum(1 for z in zones if z["road_accessibility"] == "Partially Blocked"),
        "Blocked": sum(1 for z in zones if z["road_accessibility"] == "Blocked"),
    }

    active_alerts = sum(1 for a in alerts if a["status"] == "Active")

    return {
        "total_monitored_areas": total_areas,
        "high_risk_areas": high_risk_areas,
        "severe_risk_areas": severe_areas,
        "population_affected": population_affected,
        "vulnerable_population_affected": vulnerable_affected,
        "immediate_assistance_areas": immediate_assistance_areas,
        "active_alerts_count": active_alerts,
        "risk_distribution": risk_distribution,
        "road_distribution": road_distribution,
        "data_transparency": (
            "Monitored zones include clearly labeled sample & demonstration scenarios combined with "
            "Scikit-learn AI predictions. Not connected to live meteorological telemetry."
        ),
    }


@asynccontextmanager
async def lifespan(_: FastAPI):
    ml_service.load()
    seed_database(force_reset=False)
    yield


app = FastAPI(
    title=APP_NAME,
    version="1.0.0",
    description="AI-powered flood risk prediction, impact assessment, priority ranking, and emergency decision-support API.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS if "*" not in ALLOWED_ORIGINS else ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": APP_NAME,
        "model_loaded": ml_service.is_loaded,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/dashboard")
def get_dashboard() -> Dict[str, Any]:
    zones = list_zones()
    alerts = list_alerts()
    summary = _compute_dashboard_summary(zones, alerts)
    recent_preds = list_recent_predictions(limit=8)
    return {
        "summary": summary,
        "top_priority_zones": zones[:5],
        "recent_alerts": alerts[:6],
        "recent_predictions": recent_preds,
    }


@app.get("/api/zones")
def get_zones(
    risk_level: Optional[str] = Query(default=None),
    road_accessibility: Optional[str] = Query(default=None),
) -> Dict[str, Any]:
    zones = list_zones()
    if risk_level and risk_level != "All":
        zones = [z for z in zones if z["risk_level"] == risk_level]
    if road_accessibility and road_accessibility != "All":
        zones = [z for z in zones if z["road_accessibility"] == road_accessibility]
    return {"count": len(zones), "zones": zones}


@app.get("/api/zones/{zone_code}")
def get_single_zone(zone_code: str) -> Dict[str, Any]:
    zone = get_zone_by_code(zone_code)
    if not zone:
        raise HTTPException(status_code=404, detail=f"Zone '{zone_code}' not found")
    return zone


@app.post("/api/predict")
def predict_and_assess(req: PredictionRequest) -> Dict[str, Any]:
    """
    Execute full workflow: DATA -> AI -> RISK -> IMPACT -> PRIORITY -> ACTION.
    Logs prediction in SQLite and optionally saves/updates the monitored zone.
    """
    payload = req.model_dump()
    payload["vulnerable_population"] = min(payload["vulnerable_population"], payload["population_at_risk"])

    ml_result = ml_service.predict(payload)
    impact = compute_impact_score(
        risk_level=ml_result["risk_level"],
        population_at_risk=payload["population_at_risk"],
        vulnerable_population=payload["vulnerable_population"],
        road_accessibility=payload["road_accessibility"],
        hospitals_count=payload["hospitals_count"],
        schools_count=payload["schools_count"],
        infrastructure_criticality=payload["infrastructure_criticality"],
    )

    zone_preview = {
        **payload,
        "risk_level": ml_result["risk_level"],
        "impact_score": impact["impact_score"],
        "priority_tier": impact["priority_tier"],
    }
    recommendations = generate_recommendations(zone_preview)

    now_iso = datetime.now(timezone.utc).isoformat()
    assigned_code = req.zone_code or f"SIM-{uuid.uuid4().hex[:6].upper()}"
    data_type_label = "AI Simulation (User Input)"

    with get_db_connection() as conn:
        conn.execute(
            """
            INSERT INTO predictions_log (
                zone_code, zone_name, rainfall_intensity_mm_hr, water_level_m,
                historical_7day_rainfall_mm, geo_vulnerability_score, drainage_condition,
                soil_moisture_pct, population_at_risk, vulnerable_population,
                road_accessibility, hospitals_count, schools_count, infrastructure_criticality,
                predicted_risk_level, risk_confidence, probabilities_json,
                impact_score, priority_tier, data_type, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                assigned_code,
                req.zone_name,
                req.rainfall_intensity_mm_hr,
                req.water_level_m,
                req.historical_7day_rainfall_mm,
                req.geo_vulnerability_score,
                req.drainage_condition,
                req.soil_moisture_pct,
                req.population_at_risk,
                payload["vulnerable_population"],
                req.road_accessibility,
                req.hospitals_count,
                req.schools_count,
                req.infrastructure_criticality,
                ml_result["risk_level"],
                ml_result["confidence"],
                json.dumps(ml_result["probabilities"]),
                impact["impact_score"],
                impact["priority_tier"],
                data_type_label,
                now_iso,
            ),
        )

        projected_rank = None
        if req.save_to_monitored:
            existing = conn.execute(
                "SELECT id FROM monitored_zones WHERE zone_code = ?", (assigned_code,)
            ).fetchone()

            if existing:
                conn.execute(
                    """
                    UPDATE monitored_zones SET
                        name = ?, district = ?, latitude = ?, longitude = ?,
                        rainfall_intensity_mm_hr = ?, water_level_m = ?,
                        historical_7day_rainfall_mm = ?, geo_vulnerability_score = ?,
                        drainage_condition = ?, soil_moisture_pct = ?,
                        population_at_risk = ?, vulnerable_population = ?,
                        road_accessibility = ?, hospitals_count = ?, schools_count = ?,
                        critical_infrastructure = ?, infrastructure_criticality = ?,
                        alternative_route = ?, risk_level = ?, risk_confidence = ?,
                        risk_probabilities_json = ?, impact_score = ?, priority_tier = ?,
                        recommendations_json = ?, data_type = ?, updated_at = ?
                    WHERE zone_code = ?
                    """,
                    (
                        req.zone_name,
                        req.district,
                        req.latitude,
                        req.longitude,
                        req.rainfall_intensity_mm_hr,
                        req.water_level_m,
                        req.historical_7day_rainfall_mm,
                        req.geo_vulnerability_score,
                        req.drainage_condition,
                        req.soil_moisture_pct,
                        req.population_at_risk,
                        payload["vulnerable_population"],
                        req.road_accessibility,
                        req.hospitals_count,
                        req.schools_count,
                        req.critical_infrastructure,
                        req.infrastructure_criticality,
                        req.alternative_route,
                        ml_result["risk_level"],
                        ml_result["confidence"],
                        json.dumps(ml_result["probabilities"]),
                        impact["impact_score"],
                        impact["priority_tier"],
                        json.dumps(recommendations),
                        data_type_label,
                        now_iso,
                        assigned_code,
                    ),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO monitored_zones (
                        zone_code, name, district, latitude, longitude,
                        rainfall_intensity_mm_hr, water_level_m, historical_7day_rainfall_mm,
                        geo_vulnerability_score, drainage_condition, soil_moisture_pct,
                        population_at_risk, vulnerable_population, road_accessibility,
                        hospitals_count, schools_count, critical_infrastructure,
                        infrastructure_criticality, alternative_route,
                        risk_level, risk_confidence, risk_probabilities_json,
                        impact_score, priority_rank, priority_tier, recommendations_json,
                        data_type, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 999, ?, ?, ?, ?)
                    """,
                    (
                        assigned_code,
                        req.zone_name,
                        req.district,
                        req.latitude,
                        req.longitude,
                        req.rainfall_intensity_mm_hr,
                        req.water_level_m,
                        req.historical_7day_rainfall_mm,
                        req.geo_vulnerability_score,
                        req.drainage_condition,
                        req.soil_moisture_pct,
                        req.population_at_risk,
                        payload["vulnerable_population"],
                        req.road_accessibility,
                        req.hospitals_count,
                        req.schools_count,
                        req.critical_infrastructure,
                        req.infrastructure_criticality,
                        req.alternative_route,
                        ml_result["risk_level"],
                        ml_result["confidence"],
                        json.dumps(ml_result["probabilities"]),
                        impact["impact_score"],
                        impact["priority_tier"],
                        json.dumps(recommendations),
                        data_type_label,
                        now_iso,
                    ),
                )

            ranked = recalculate_all_priorities(conn)
            for z in ranked:
                if z["zone_code"] == assigned_code:
                    projected_rank = z["priority_rank"]
                    break

            if ml_result["risk_level"] in ("High Risk", "Severe Risk"):
                severity = (
                    "Critical"
                    if (ml_result["risk_level"] == "Severe Risk" or req.road_accessibility == "Blocked")
                    else "High"
                )
                conn.execute(
                    """
                    INSERT INTO alerts (zone_code, zone_name, severity, title, message, status, data_type, created_at)
                    VALUES (?, ?, ?, ?, ?, 'Active', ?, ?)
                    """,
                    (
                        assigned_code,
                        req.zone_name,
                        severity,
                        f"{ml_result['risk_level']} Simulation Alert - {req.zone_name}",
                        (
                            f"AI Impact Score {impact['impact_score']}/100 (Priority #{projected_rank}). "
                            f"{req.population_at_risk:,} people at risk; roads {req.road_accessibility}."
                        ),
                        data_type_label,
                        now_iso,
                    ),
                )
        else:
            # Estimate hypothetical rank against existing monitored zones
            existing_zones = conn.execute("SELECT impact_score FROM monitored_zones").fetchall()
            higher_count = sum(1 for r in existing_zones if float(r["impact_score"]) > impact["impact_score"])
            projected_rank = higher_count + 1

    return {
        "zone_code": assigned_code,
        "zone_name": req.zone_name,
        "data_type": data_type_label,
        "prediction": ml_result,
        "impact_assessment": impact,
        "projected_priority_rank": projected_rank,
        "recommendations": recommendations,
        "disclaimer": (
            "Decision-support AI simulation output only; not confirmed real-time emergency instructions."
        ),
        "saved_to_monitored": req.save_to_monitored,
    }


@app.get("/api/alerts")
def get_alerts(status: Optional[str] = Query(default=None)) -> Dict[str, Any]:
    alerts = list_alerts(status=status)
    return {"count": len(alerts), "alerts": alerts}


@app.post("/api/alerts/{alert_id}/acknowledge")
def ack_alert(alert_id: int) -> Dict[str, Any]:
    updated = acknowledge_alert(alert_id)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Alert {alert_id} not found")
    return {"alert": updated}


@app.get("/api/model/metrics")
def get_model_metrics() -> Dict[str, Any]:
    return ml_service.get_metrics()


@app.post("/api/demo/reset")
def reset_demo_data() -> Dict[str, Any]:
    seed_database(force_reset=True)
    return {"status": "reset_complete", "zones_count": len(list_zones())}


@app.get("/api/reports/pdf")
def download_pdf_report() -> Response:
    zones = list_zones()
    alerts = list_alerts()
    summary = _compute_dashboard_summary(zones, alerts)
    pdf_bytes = build_flood_pdf_report(zones=zones, summary=summary, alerts=alerts)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="Flood_Intelligence_Situational_Report.pdf"'
        },
    )
