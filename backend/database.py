"""SQLite database connection, initialization, and query helpers."""

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Dict, Generator, List, Optional

from backend.config import DATABASE_PATH, SCHEMA_PATH, SEED_ZONES_PATH
from backend.impact_engine import compute_impact_score, generate_recommendations, rank_zones
from backend.ml_service import ml_service


@contextmanager
def get_db_connection() -> Generator[sqlite3.Connection, None, None]:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DATABASE_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_schema(conn: sqlite3.Connection) -> None:
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema_sql = f.read()
    conn.executescript(schema_sql)


def _deserialize_zone(row: sqlite3.Row) -> Dict[str, Any]:
    item = dict(row)
    item["risk_probabilities"] = json.loads(item.pop("risk_probabilities_json", "{}") or "{}")
    item["recommendations"] = json.loads(item.pop("recommendations_json", "[]") or "[]")
    return item


def recalculate_all_priorities(conn: sqlite3.Connection) -> List[Dict[str, Any]]:
    """Recompute impact scores, priority rankings, and recommendations across all zones."""
    rows = conn.execute("SELECT * FROM monitored_zones").fetchall()
    zones = [_deserialize_zone(r) for r in rows]

    for zone in zones:
        impact = compute_impact_score(
            risk_level=zone["risk_level"],
            population_at_risk=zone["population_at_risk"],
            vulnerable_population=zone["vulnerable_population"],
            road_accessibility=zone["road_accessibility"],
            hospitals_count=zone["hospitals_count"],
            schools_count=zone["schools_count"],
            infrastructure_criticality=zone["infrastructure_criticality"],
        )
        zone["impact_score"] = impact["impact_score"]
        zone["priority_tier"] = impact["priority_tier"]
        zone["recommendations"] = generate_recommendations(zone)

    ranked = rank_zones(zones)
    for zone in ranked:
        conn.execute(
            """
            UPDATE monitored_zones
            SET impact_score = ?, priority_rank = ?, priority_tier = ?, recommendations_json = ?
            WHERE zone_code = ?
            """,
            (
                zone["impact_score"],
                zone["priority_rank"],
                zone["priority_tier"],
                json.dumps(zone["recommendations"]),
                zone["zone_code"],
            ),
        )
    return ranked


def seed_database(force_reset: bool = False) -> None:
    """Populate SQLite with sample monitored zones, ML predictions, and initial alerts."""
    with get_db_connection() as conn:
        init_schema(conn)
        existing_count = conn.execute("SELECT COUNT(*) FROM monitored_zones").fetchone()[0]
        if existing_count > 0 and not force_reset:
            return

        if force_reset:
            conn.execute("DELETE FROM monitored_zones")
            conn.execute("DELETE FROM alerts")
            conn.execute("DELETE FROM predictions_log")

        with open(SEED_ZONES_PATH, "r", encoding="utf-8") as f:
            seed_zones = json.load(f)

        now_iso = datetime.now(timezone.utc).isoformat()
        prepared_zones: List[Dict[str, Any]] = []

        for raw in seed_zones:
            pred = ml_service.predict(raw)
            impact = compute_impact_score(
                risk_level=pred["risk_level"],
                population_at_risk=raw["population_at_risk"],
                vulnerable_population=raw["vulnerable_population"],
                road_accessibility=raw["road_accessibility"],
                hospitals_count=raw["hospitals_count"],
                schools_count=raw["schools_count"],
                infrastructure_criticality=raw["infrastructure_criticality"],
            )
            enriched = {
                **raw,
                "risk_level": pred["risk_level"],
                "risk_confidence": pred["confidence"],
                "risk_probabilities": pred["probabilities"],
                "impact_score": impact["impact_score"],
                "priority_tier": impact["priority_tier"],
                "updated_at": now_iso,
            }
            enriched["recommendations"] = generate_recommendations(enriched)
            prepared_zones.append(enriched)

        ranked_zones = rank_zones(prepared_zones)

        for z in ranked_zones:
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
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    z["zone_code"],
                    z["name"],
                    z["district"],
                    z["latitude"],
                    z["longitude"],
                    z["rainfall_intensity_mm_hr"],
                    z["water_level_m"],
                    z["historical_7day_rainfall_mm"],
                    z["geo_vulnerability_score"],
                    z["drainage_condition"],
                    z["soil_moisture_pct"],
                    z["population_at_risk"],
                    z["vulnerable_population"],
                    z["road_accessibility"],
                    z["hospitals_count"],
                    z["schools_count"],
                    z["critical_infrastructure"],
                    z["infrastructure_criticality"],
                    z["alternative_route"],
                    z["risk_level"],
                    z["risk_confidence"],
                    json.dumps(z["risk_probabilities"]),
                    z["impact_score"],
                    z["priority_rank"],
                    z["priority_tier"],
                    json.dumps(z["recommendations"]),
                    z["data_type"],
                    z["updated_at"],
                ),
            )

            # Auto-generate initial alerts for Severe and High Risk zones
            if z["risk_level"] in ("Severe Risk", "High Risk"):
                severity = "Critical" if (z["risk_level"] == "Severe Risk" or z["road_accessibility"] == "Blocked") else "High"
                title = f"{z['risk_level']} & {z['road_accessibility']} Access - {z['name']}"
                message = (
                    f"Impact Score {z['impact_score']}/100 (Priority #{z['priority_rank']}). "
                    f"{z['population_at_risk']:,} residents exposed; roads {z['road_accessibility']}. "
                    f"Suggested corridor: {z['alternative_route']}."
                )
                conn.execute(
                    """
                    INSERT INTO alerts (zone_code, zone_name, severity, title, message, status, data_type, created_at)
                    VALUES (?, ?, ?, ?, ?, 'Active', ?, ?)
                    """,
                    (z["zone_code"], z["name"], severity, title, message, z["data_type"], now_iso),
                )


def list_zones() -> List[Dict[str, Any]]:
    with get_db_connection() as conn:
        rows = conn.execute("SELECT * FROM monitored_zones ORDER BY priority_rank ASC").fetchall()
        return [_deserialize_zone(r) for r in rows]


def get_zone_by_code(zone_code: str) -> Optional[Dict[str, Any]]:
    with get_db_connection() as conn:
        row = conn.execute("SELECT * FROM monitored_zones WHERE zone_code = ?", (zone_code,)).fetchone()
        return _deserialize_zone(row) if row else None


def list_alerts(status: Optional[str] = None) -> List[Dict[str, Any]]:
    with get_db_connection() as conn:
        if status and status != "All":
            rows = conn.execute(
                "SELECT * FROM alerts WHERE status = ? ORDER BY id DESC", (status,)
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM alerts ORDER BY id DESC").fetchall()
        return [dict(r) for r in rows]


def acknowledge_alert(alert_id: int) -> Optional[Dict[str, Any]]:
    with get_db_connection() as conn:
        conn.execute("UPDATE alerts SET status = 'Acknowledged' WHERE id = ?", (alert_id,))
        row = conn.execute("SELECT * FROM alerts WHERE id = ?", (alert_id,)).fetchone()
        return dict(row) if row else None


def list_recent_predictions(limit: int = 15) -> List[Dict[str, Any]]:
    with get_db_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM predictions_log ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
        results = []
        for r in rows:
            item = dict(r)
            item["probabilities"] = json.loads(item.pop("probabilities_json", "{}") or "{}")
            results.append(item)
        return results
