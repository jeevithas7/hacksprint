"""
Impact Assessment, Risk Prioritization, and Decision-Support Recommendation Engine
-----------------------------------------------------------------------------------
Implements the RISK -> IMPACT -> PRIORITY -> ACTION stages of the core workflow.

Key Scenario Principle:
Two zones with identical flood probability (e.g., both 'High Risk') must NOT receive
the same emergency priority if one has a much larger population at risk and blocked
evacuation roads (Zone A: 5,000 people, Blocked roads > Zone B: 500 people, Accessible roads).
"""

import math
from typing import Any, Dict, List

RISK_WEIGHTS = {
    "Low Risk": 15.0,
    "Moderate Risk": 40.0,
    "High Risk": 72.0,
    "Severe Risk": 95.0,
}

ROAD_ACCESS_PENALTY = {
    "Accessible": 2.0,
    "Partially Blocked": 14.0,
    "Blocked": 26.0,
}


def compute_impact_score(
    risk_level: str,
    population_at_risk: int,
    vulnerable_population: int,
    road_accessibility: str,
    hospitals_count: int = 0,
    schools_count: int = 0,
    infrastructure_criticality: float = 5.0,
) -> Dict[str, Any]:
    """
    Calculate a transparent 0-100 composite impact score and sub-component breakdown.

    Weights:
    - Flood Severity Base (35% max): derived from AI-predicted risk class
    - Population Exposure (28% max): log-scaled population + vulnerable share bonus
    - Road Isolation Penalty (22% max): blocked/partial roads impede evacuation & aid
    - Critical Infrastructure & Facilities (15% max): hospitals, schools, grid/water nodes
    """
    risk_base = RISK_WEIGHTS.get(risk_level, 40.0)
    severity_component = (risk_base / 100.0) * 35.0

    # Log scale handles 100 to 10,000+ residents smoothly while strongly differentiating 500 vs 5,000
    pop = max(0, int(population_at_risk))
    vuln = max(0, min(int(vulnerable_population), pop))
    pop_norm = min(1.0, math.log10(pop + 10) / 4.2) if pop > 0 else 0.0
    vuln_ratio = (vuln / pop) if pop > 0 else 0.0
    population_component = min(28.0, (pop_norm * 22.0) + (vuln_ratio * 12.0))

    road_penalty_raw = ROAD_ACCESS_PENALTY.get(road_accessibility, 10.0)
    # Road isolation becomes even more severe when flood risk is High or Severe
    risk_multiplier = 1.0 if risk_level in ("High Risk", "Severe Risk") else 0.55
    road_component = min(22.0, (road_penalty_raw / 26.0) * 22.0 * risk_multiplier)

    facilities_score = min(1.0, (hospitals_count * 2.0 + schools_count * 1.0) / 10.0)
    infra_norm = min(1.0, max(0.0, float(infrastructure_criticality)) / 10.0)
    infra_component = min(15.0, (infra_norm * 10.0) + (facilities_score * 5.0))

    total_score = round(
        min(100.0, severity_component + population_component + road_component + infra_component),
        1,
    )

    if total_score >= 75.0:
        priority_tier = "Critical"
    elif total_score >= 55.0:
        priority_tier = "High"
    elif total_score >= 35.0:
        priority_tier = "Elevated"
    else:
        priority_tier = "Monitor"

    return {
        "impact_score": total_score,
        "priority_tier": priority_tier,
        "breakdown": {
            "severity_component": round(severity_component, 1),
            "population_component": round(population_component, 1),
            "road_isolation_component": round(road_component, 1),
            "infrastructure_component": round(infra_component, 1),
        },
    }


def generate_recommendations(zone: Dict[str, Any]) -> List[Dict[str, str]]:
    """
    Generate structured decision-support recommendations for disaster managers.
    All outputs are explicitly labeled as decision-support guidance, not official orders.
    """
    risk = zone.get("risk_level", "Moderate Risk")
    road = zone.get("road_accessibility", "Accessible")
    pop = int(zone.get("population_at_risk", 0))
    vuln = int(zone.get("vulnerable_population", 0))
    hospitals = int(zone.get("hospitals_count", 0))
    schools = int(zone.get("schools_count", 0))
    alt_route = zone.get("alternative_route", "Nearest high-ground arterial corridor")
    infra = zone.get("critical_infrastructure", "Local utility nodes")
    impact_score = float(zone.get("impact_score", 0.0))

    recs: List[Dict[str, str]] = []

    if risk in ("Severe Risk", "High Risk") and road == "Blocked":
        recs.append(
            {
                "category": "Rescue Operations",
                "urgency": "Immediate",
                "action": (
                    f"Prioritize swift-water boat and amphibious rescue dispatch; primary roads are blocked "
                    f"with {pop:,} residents in the risk perimeter."
                ),
            }
        )
        recs.append(
            {
                "category": "Route & Access",
                "urgency": "Immediate",
                "action": f"Re-route emergency convoys via alternative corridor: {alt_route}.",
            }
        )
    elif road == "Partially Blocked":
        recs.append(
            {
                "category": "Route & Access",
                "urgency": "High",
                "action": (
                    f"Deploy high-clearance rescue vehicles and traffic control; maintain lifeline access "
                    f"using {alt_route}."
                ),
            }
        )
    else:
        recs.append(
            {
                "category": "Route & Access",
                "urgency": "Standard" if risk in ("Low Risk", "Moderate Risk") else "High",
                "action": f"Keep evacuation corridor clear ({alt_route}) and pre-stage rapid response units.",
            }
        )

    if vuln > 0 and risk in ("Severe Risk", "High Risk", "Moderate Risk"):
        recs.append(
            {
                "category": "Vulnerable Evacuation",
                "urgency": "Immediate" if risk in ("Severe Risk", "High Risk") else "Moderate",
                "action": (
                    f"Initiate assisted evacuation for ~{vuln:,} vulnerable residents (elderly, children, "
                    f"medical-needs households) before water levels peak."
                ),
            }
        )

    if hospitals > 0 or schools > 0:
        recs.append(
            {
                "category": "Critical Facilities",
                "urgency": "Immediate" if risk == "Severe Risk" else "High",
                "action": (
                    f"Protect {hospitals} hospital(s) with backup power/flood barriers and evaluate "
                    f"{schools} school(s) for safe emergency shelter conversion."
                ),
            }
        )

    # Resource allocation estimate based on population and impact score
    boats_needed = max(1, math.ceil(pop / 850)) if (risk in ("Severe Risk", "High Risk") and road != "Accessible") else (1 if risk == "High Risk" else 0)
    relief_kits = max(50, math.ceil(pop * 0.35)) if risk in ("Severe Risk", "High Risk") else max(20, math.ceil(pop * 0.15))
    medical_teams = max(1, hospitals + (1 if impact_score >= 70 else 0))

    recs.append(
        {
            "category": "Resource Allocation",
            "urgency": "High" if impact_score >= 60 else "Planned",
            "action": (
                f"Suggested staging: {boats_needed} rescue boat unit(s), {medical_teams} mobile medical team(s), "
                f"and ~{relief_kits:,} emergency food/water kits; safeguard {infra}."
            ),
        }
    )

    return recs


def rank_zones(zones: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Sort zones by impact_score descending (ties broken by population & road blockage) and assign priority_rank."""
    road_order = {"Blocked": 3, "Partially Blocked": 2, "Accessible": 1}

    sorted_zones = sorted(
        zones,
        key=lambda z: (
            float(z.get("impact_score", 0.0)),
            road_order.get(z.get("road_accessibility", "Accessible"), 0),
            int(z.get("population_at_risk", 0)),
        ),
        reverse=True,
    )

    for idx, zone in enumerate(sorted_zones, start=1):
        zone["priority_rank"] = idx

    return sorted_zones
