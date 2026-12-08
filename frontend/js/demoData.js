/**
 * Client-Side Demo Mode Engine & Sample Dataset Fallback
 * ----------------------------------------------------
 * Ensures 100% functional demonstration on GitHub Pages or offline browsers
 * whenever the FastAPI/Render backend is unavailable or sleeping.
 */
(function () {
  const SEED_ZONES = [
    {
      zone_code: "ZONE-A",
      name: "Zone A: Riverside Ward 4 (Adyar North)",
      district: "South Riverfront Basin",
      latitude: 13.0145,
      longitude: 80.2412,
      rainfall_intensity_mm_hr: 84.0,
      water_level_m: 6.2,
      historical_7day_rainfall_mm: 230.0,
      geo_vulnerability_score: 7.5,
      drainage_condition: "Moderate",
      soil_moisture_pct: 80.0,
      population_at_risk: 5000,
      vulnerable_population: 1350,
      road_accessibility: "Blocked",
      hospitals_count: 2,
      schools_count: 3,
      critical_infrastructure: "Water Treatment Plant & 110kV Substation",
      infrastructure_criticality: 9.0,
      alternative_route: "Staging via Sardar Patel Elevated Corridor & Rescue Boats",
      data_type: "Sample Demonstration Scenario",
    },
    {
      zone_code: "ZONE-B",
      name: "Zone B: Hillside Sector 2 (Guindy Ridge)",
      district: "Upper Terrace",
      latitude: 13.0067,
      longitude: 80.2105,
      rainfall_intensity_mm_hr: 84.0,
      water_level_m: 6.2,
      historical_7day_rainfall_mm: 230.0,
      geo_vulnerability_score: 7.5,
      drainage_condition: "Moderate",
      soil_moisture_pct: 80.0,
      population_at_risk: 500,
      vulnerable_population: 75,
      road_accessibility: "Accessible",
      hospitals_count: 0,
      schools_count: 1,
      critical_infrastructure: "Local Distribution Feeder",
      infrastructure_criticality: 3.5,
      alternative_route: "NH-48 Ridge Arterial Open",
      data_type: "Sample Demonstration Scenario",
    },
    {
      zone_code: "ZONE-03",
      name: "Velachery Marsh Basin",
      district: "Southern Wetlands",
      latitude: 12.9792,
      longitude: 80.2184,
      rainfall_intensity_mm_hr: 136.0,
      water_level_m: 8.8,
      historical_7day_rainfall_mm: 355.0,
      geo_vulnerability_score: 9.4,
      drainage_condition: "Saturated",
      soil_moisture_pct: 94.0,
      population_at_risk: 7400,
      vulnerable_population: 2100,
      road_accessibility: "Blocked",
      hospitals_count: 3,
      schools_count: 5,
      critical_infrastructure: "Regional Medical Center & Emergency Depot",
      infrastructure_criticality: 9.5,
      alternative_route: "MRTS Elevated Rail Corridor & Southern Ring Bypass",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-04",
      name: "Kotturpuram Canal Belt",
      district: "Central Canal Zone",
      latitude: 13.0185,
      longitude: 80.2448,
      rainfall_intensity_mm_hr: 118.0,
      water_level_m: 7.9,
      historical_7day_rainfall_mm: 310.0,
      geo_vulnerability_score: 8.9,
      drainage_condition: "Saturated",
      soil_moisture_pct: 91.0,
      population_at_risk: 4200,
      vulnerable_population: 1120,
      road_accessibility: "Partially Blocked",
      hospitals_count: 2,
      schools_count: 2,
      critical_infrastructure: "Sewerage Pumping Station & Bridge Approach",
      infrastructure_criticality: 8.0,
      alternative_route: "Anna Flyover Northbound Detour",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-05",
      name: "Saidapet River Bend",
      district: "Central River Basin",
      latitude: 13.0213,
      longitude: 80.2231,
      rainfall_intensity_mm_hr: 96.0,
      water_level_m: 7.1,
      historical_7day_rainfall_mm: 270.0,
      geo_vulnerability_score: 8.3,
      drainage_condition: "Poor",
      soil_moisture_pct: 85.0,
      population_at_risk: 3600,
      vulnerable_population: 920,
      road_accessibility: "Partially Blocked",
      hospitals_count: 1,
      schools_count: 3,
      critical_infrastructure: "Metro Rail Substation & Main Bridge",
      infrastructure_criticality: 7.5,
      alternative_route: "Mount Road Elevated Span",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-06",
      name: "Ennore Coastal Flats",
      district: "North Coastal Belt",
      latitude: 13.2135,
      longitude: 80.321,
      rainfall_intensity_mm_hr: 124.0,
      water_level_m: 8.4,
      historical_7day_rainfall_mm: 325.0,
      geo_vulnerability_score: 9.1,
      drainage_condition: "Poor",
      soil_moisture_pct: 90.0,
      population_at_risk: 2900,
      vulnerable_population: 870,
      road_accessibility: "Blocked",
      hospitals_count: 1,
      schools_count: 2,
      critical_infrastructure: "Coastal Power Grid & Fuel Terminal",
      infrastructure_criticality: 8.8,
      alternative_route: "Ennore High Road Inland Route (4x4 Vehicles Only)",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-07",
      name: "Perungudi IT Floodplain",
      district: "OMR Lowlands",
      latitude: 12.9654,
      longitude: 80.2461,
      rainfall_intensity_mm_hr: 74.0,
      water_level_m: 5.4,
      historical_7day_rainfall_mm: 195.0,
      geo_vulnerability_score: 7.1,
      drainage_condition: "Poor",
      soil_moisture_pct: 79.0,
      population_at_risk: 3100,
      vulnerable_population: 480,
      road_accessibility: "Partially Blocked",
      hospitals_count: 1,
      schools_count: 2,
      critical_infrastructure: "Telecom Fiber Hub & Data Center Backup",
      infrastructure_criticality: 7.2,
      alternative_route: "OMR East Service Corridor",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-08",
      name: "Mylapore Tank Basin",
      district: "East Heritage Zone",
      latitude: 13.0338,
      longitude: 80.2687,
      rainfall_intensity_mm_hr: 58.0,
      water_level_m: 4.5,
      historical_7day_rainfall_mm: 150.0,
      geo_vulnerability_score: 5.8,
      drainage_condition: "Moderate",
      soil_moisture_pct: 68.0,
      population_at_risk: 2400,
      vulnerable_population: 610,
      road_accessibility: "Accessible",
      hospitals_count: 2,
      schools_count: 3,
      critical_infrastructure: "Community Shelter & Clinic",
      infrastructure_criticality: 6.0,
      alternative_route: "Luz Church Road - Marina Arterial",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-09",
      name: "Tambaram Lake Overflow Zone",
      district: "Southwest Suburbs",
      latitude: 12.9249,
      longitude: 80.118,
      rainfall_intensity_mm_hr: 64.0,
      water_level_m: 4.9,
      historical_7day_rainfall_mm: 168.0,
      geo_vulnerability_score: 6.4,
      drainage_condition: "Moderate",
      soil_moisture_pct: 72.0,
      population_at_risk: 1850,
      vulnerable_population: 420,
      road_accessibility: "Partially Blocked",
      hospitals_count: 1,
      schools_count: 2,
      critical_infrastructure: "Rail Yard & Municipal Water Tank",
      infrastructure_criticality: 6.2,
      alternative_route: "GST Road Flyover Westbound",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-10",
      name: "Anna Nagar West Ridge",
      district: "Northwest Urban Sector",
      latitude: 13.085,
      longitude: 80.2101,
      rainfall_intensity_mm_hr: 38.0,
      water_level_m: 3.1,
      historical_7day_rainfall_mm: 110.0,
      geo_vulnerability_score: 4.2,
      drainage_condition: "Good",
      soil_moisture_pct: 54.0,
      population_at_risk: 1100,
      vulnerable_population: 190,
      road_accessibility: "Accessible",
      hospitals_count: 2,
      schools_count: 4,
      critical_infrastructure: "Primary Relief Staging Warehouse",
      infrastructure_criticality: 5.5,
      alternative_route: "Inner Ring Road Fully Operational",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-11",
      name: "Porur Reservoir Downstream",
      district: "Western Catchment",
      latitude: 13.0382,
      longitude: 80.1565,
      rainfall_intensity_mm_hr: 52.0,
      water_level_m: 4.2,
      historical_7day_rainfall_mm: 142.0,
      geo_vulnerability_score: 5.9,
      drainage_condition: "Moderate",
      soil_moisture_pct: 66.0,
      population_at_risk: 1600,
      vulnerable_population: 340,
      road_accessibility: "Accessible",
      hospitals_count: 1,
      schools_count: 2,
      critical_infrastructure: "Reservoir Spillway Telemetry",
      infrastructure_criticality: 6.5,
      alternative_route: "Mount-Poonamallee High Road",
      data_type: "Sample Dataset",
    },
    {
      zone_code: "ZONE-12",
      name: "Nungambakkam Elevated Core",
      district: "Central Highland",
      latitude: 13.0604,
      longitude: 80.2425,
      rainfall_intensity_mm_hr: 22.0,
      water_level_m: 1.9,
      historical_7day_rainfall_mm: 64.0,
      geo_vulnerability_score: 2.6,
      drainage_condition: "Good",
      soil_moisture_pct: 41.0,
      population_at_risk: 450,
      vulnerable_population: 60,
      road_accessibility: "Accessible",
      hospitals_count: 3,
      schools_count: 3,
      critical_infrastructure: "Disaster Command Backup Center",
      infrastructure_criticality: 4.0,
      alternative_route: "All Primary Arterials Clear",
      data_type: "Sample Dataset",
    },
  ];

  const DRAINAGE_WEIGHT = { Good: 0.0, Moderate: 1.2, Poor: 2.4, Saturated: 3.2 };
  const RISK_WEIGHTS = { "Low Risk": 15.0, "Moderate Risk": 40.0, "High Risk": 72.0, "Severe Risk": 95.0 };
  const ROAD_PENALTY = { Accessible: 2.0, "Partially Blocked": 14.0, Blocked: 26.0 };

  function predictRiskClient(p) {
    const rain = Number(p.rainfall_intensity_mm_hr);
    const water = Number(p.water_level_m);
    const hist = Number(p.historical_7day_rainfall_mm);
    const geo = Number(p.geo_vulnerability_score);
    const soil = Number(p.soil_moisture_pct ?? 70);
    const drain = DRAINAGE_WEIGHT[p.drainage_condition] ?? 1.2;

    let score =
      (rain / 150.0) * 3.5 +
      (water / 10.0) * 3.8 +
      (hist / 400.0) * 1.8 +
      (geo / 10.0) * 2.2 +
      drain * 0.65 +
      (soil / 100.0) * 1.4;

    if (rain > 75 && water > 5.5) score += 1.1;
    if ((p.drainage_condition === "Poor" || p.drainage_condition === "Saturated") && hist > 200) score += 0.8;

    const centers = {
      "Low Risk": 3.2,
      "Moderate Risk": 6.2,
      "High Risk": 9.1,
      "Severe Risk": 11.8,
    };

    const rawWeights = {};
    let sumExp = 0;
    for (const [cls, c] of Object.entries(centers)) {
      const dist = Math.abs(score - c);
      const w = Math.exp(-dist * 1.35);
      rawWeights[cls] = w;
      sumExp += w;
    }

    const probabilities = {};
    let risk_level = "Moderate Risk";
    let bestProb = -1;
    for (const cls of Object.keys(centers)) {
      const prob = Number((rawWeights[cls] / sumExp).toFixed(4));
      probabilities[cls] = prob;
      if (prob > bestProb) {
        bestProb = prob;
        risk_level = cls;
      }
    }

    const drivers = [];
    if (water >= 6.5) drivers.push(`Critical gauge water level (${water} m)`);
    else if (water >= 4.5) drivers.push(`Elevated water level (${water} m)`);
    if (rain >= 80) drivers.push(`Intense rainfall (${rain} mm/hr)`);
    else if (rain >= 45) drivers.push(`Moderate-to-heavy rainfall (${rain} mm/hr)`);
    if (hist >= 200) drivers.push(`High 7-day antecedent rainfall (${hist} mm)`);
    if (p.drainage_condition === "Poor" || p.drainage_condition === "Saturated") {
      drivers.push(`${p.drainage_condition} drainage capacity`);
    }
    if (geo >= 7.0) drivers.push(`High geographical vulnerability (${geo}/10)`);
    if (drivers.length === 0) drivers.push("Hydrological indicators within normal thresholds");

    return {
      risk_level,
      confidence: bestProb,
      probabilities,
      key_drivers: drivers,
    };
  }

  function computeImpactClient(riskLevel, pop, vuln, road, hospitals, schools, infraCrit) {
    const riskBase = RISK_WEIGHTS[riskLevel] ?? 40.0;
    const severityComponent = (riskBase / 100.0) * 35.0;

    const safePop = Math.max(0, Number(pop));
    const safeVuln = Math.max(0, Math.min(Number(vuln), safePop));
    const popNorm = safePop > 0 ? Math.min(1.0, Math.log10(safePop + 10) / 4.2) : 0.0;
    const vulnRatio = safePop > 0 ? safeVuln / safePop : 0.0;
    const populationComponent = Math.min(28.0, popNorm * 22.0 + vulnRatio * 12.0);

    const roadPenalty = ROAD_PENALTY[road] ?? 10.0;
    const mult = riskLevel === "High Risk" || riskLevel === "Severe Risk" ? 1.0 : 0.55;
    const roadComponent = Math.min(22.0, (roadPenalty / 26.0) * 22.0 * mult);

    const facScore = Math.min(1.0, (Number(hospitals) * 2.0 + Number(schools)) / 10.0);
    const infraNorm = Math.min(1.0, Math.max(0.0, Number(infraCrit)) / 10.0);
    const infraComponent = Math.min(15.0, infraNorm * 10.0 + facScore * 5.0);

    const impact_score = Number(
      Math.min(100.0, severityComponent + populationComponent + roadComponent + infraComponent).toFixed(1)
    );

    let priority_tier = "Monitor";
    if (impact_score >= 75) priority_tier = "Critical";
    else if (impact_score >= 55) priority_tier = "High";
    else if (impact_score >= 35) priority_tier = "Elevated";

    return {
      impact_score,
      priority_tier,
      breakdown: {
        severity_component: Number(severityComponent.toFixed(1)),
        population_component: Number(populationComponent.toFixed(1)),
        road_isolation_component: Number(roadComponent.toFixed(1)),
        infrastructure_component: Number(infraComponent.toFixed(1)),
      },
    };
  }

  function generateRecommendationsClient(z) {
    const recs = [];
    const risk = z.risk_level;
    const road = z.road_accessibility;
    const pop = Number(z.population_at_risk);
    const vuln = Number(z.vulnerable_population);
    const hosp = Number(z.hospitals_count || 0);
    const sch = Number(z.schools_count || 0);
    const alt = z.alternative_route || "Nearest high-ground corridor";
    const infra = z.critical_infrastructure || "Local utility nodes";

    if ((risk === "Severe Risk" || risk === "High Risk") && road === "Blocked") {
      recs.push({
        category: "Rescue Operations",
        urgency: "Immediate",
        action: `Prioritize swift-water boat and amphibious rescue dispatch; primary roads are blocked with ${pop.toLocaleString()} residents in the risk perimeter.`,
      });
      recs.push({
        category: "Route & Access",
        urgency: "Immediate",
        action: `Re-route emergency convoys via alternative corridor: ${alt}.`,
      });
    } else if (road === "Partially Blocked") {
      recs.push({
        category: "Route & Access",
        urgency: "High",
        action: `Deploy high-clearance rescue vehicles and maintain lifeline access using ${alt}.`,
      });
    } else {
      recs.push({
        category: "Route & Access",
        urgency: risk === "High Risk" || risk === "Severe Risk" ? "High" : "Standard",
        action: `Keep evacuation corridor clear (${alt}) and pre-stage rapid response units.`,
      });
    }

    if (vuln > 0 && risk !== "Low Risk") {
      recs.push({
        category: "Vulnerable Evacuation",
        urgency: risk === "Severe Risk" || risk === "High Risk" ? "Immediate" : "Moderate",
        action: `Initiate assisted evacuation for ~${vuln.toLocaleString()} vulnerable residents before water levels peak.`,
      });
    }

    if (hosp > 0 || sch > 0) {
      recs.push({
        category: "Critical Facilities",
        urgency: risk === "Severe Risk" ? "Immediate" : "High",
        action: `Protect ${hosp} hospital(s) with backup power/flood barriers and evaluate ${sch} school(s) for shelter conversion.`,
      });
    }

    const boats =
      (risk === "Severe Risk" || risk === "High Risk") && road !== "Accessible"
        ? Math.max(1, Math.ceil(pop / 850))
        : risk === "High Risk"
          ? 1
          : 0;
    const kits =
      risk === "Severe Risk" || risk === "High Risk"
        ? Math.max(50, Math.ceil(pop * 0.35))
        : Math.max(20, Math.ceil(pop * 0.15));
    const medTeams = Math.max(1, hosp + (z.impact_score >= 70 ? 1 : 0));

    recs.push({
      category: "Resource Allocation",
      urgency: z.impact_score >= 60 ? "High" : "Planned",
      action: `Suggested staging: ${boats} rescue boat unit(s), ${medTeams} medical team(s), and ~${kits.toLocaleString()} relief kits; safeguard ${infra}.`,
    });

    return recs;
  }

  function rankZonesClient(list) {
    const roadOrder = { Blocked: 3, "Partially Blocked": 2, Accessible: 1 };
    const sorted = [...list].sort((a, b) => {
      if (b.impact_score !== a.impact_score) return b.impact_score - a.impact_score;
      const rDiff = (roadOrder[b.road_accessibility] || 0) - (roadOrder[a.road_accessibility] || 0);
      if (rDiff !== 0) return rDiff;
      return b.population_at_risk - a.population_at_risk;
    });
    sorted.forEach((z, idx) => {
      z.priority_rank = idx + 1;
    });
    return sorted;
  }

  let state = { zones: [], alerts: [] };

  function resetState() {
    const now = new Date().toISOString();
    const enriched = SEED_ZONES.map((raw) => {
      const pred = predictRiskClient(raw);
      const imp = computeImpactClient(
        pred.risk_level,
        raw.population_at_risk,
        raw.vulnerable_population,
        raw.road_accessibility,
        raw.hospitals_count,
        raw.schools_count,
        raw.infrastructure_criticality
      );
      const z = {
        ...raw,
        risk_level: pred.risk_level,
        risk_confidence: pred.confidence,
        risk_probabilities: pred.probabilities,
        impact_score: imp.impact_score,
        priority_tier: imp.priority_tier,
        updated_at: now,
      };
      z.recommendations = generateRecommendationsClient(z);
      return z;
    });
    state.zones = rankZonesClient(enriched);

    let alertId = 1;
    state.alerts = state.zones
      .filter((z) => z.risk_level === "Severe Risk" || z.risk_level === "High Risk")
      .map((z) => ({
        id: alertId++,
        zone_code: z.zone_code,
        zone_name: z.name,
        severity: z.risk_level === "Severe Risk" || z.road_accessibility === "Blocked" ? "Critical" : "High",
        title: `${z.risk_level} & ${z.road_accessibility} Access - ${z.name}`,
        message: `Impact Score ${z.impact_score}/100 (Priority #${z.priority_rank}). ${z.population_at_risk.toLocaleString()} residents exposed; roads ${z.road_accessibility}.`,
        status: "Active",
        data_type: z.data_type,
        created_at: now,
      }))
      .reverse();
  }

  resetState();

  window.DemoEngine = {
    reset: () => {
      resetState();
      return { status: "reset_complete", zones_count: state.zones.length };
    },
    getDashboard: () => {
      const zones = state.zones;
      const alerts = state.alerts;
      const summary = {
        total_monitored_areas: zones.length,
        high_risk_areas: zones.filter((z) => z.risk_level === "High Risk" || z.risk_level === "Severe Risk").length,
        severe_risk_areas: zones.filter((z) => z.risk_level === "Severe Risk").length,
        population_affected: zones
          .filter((z) => z.risk_level !== "Low Risk")
          .reduce((acc, z) => acc + z.population_at_risk, 0),
        vulnerable_population_affected: zones
          .filter((z) => z.risk_level !== "Low Risk")
          .reduce((acc, z) => acc + z.vulnerable_population, 0),
        immediate_assistance_areas: zones.filter(
          (z) => z.priority_tier === "Critical" || z.priority_tier === "High" || z.impact_score >= 60
        ).length,
        active_alerts_count: alerts.filter((a) => a.status === "Active").length,
        risk_distribution: {
          "Low Risk": zones.filter((z) => z.risk_level === "Low Risk").length,
          "Moderate Risk": zones.filter((z) => z.risk_level === "Moderate Risk").length,
          "High Risk": zones.filter((z) => z.risk_level === "High Risk").length,
          "Severe Risk": zones.filter((z) => z.risk_level === "Severe Risk").length,
        },
        data_transparency:
          "Demo Mode Active (Client-Side Sample Dataset & Heuristic Model). Start the FastAPI backend for live Scikit-learn inference & SQLite persistence.",
      };
      return {
        summary,
        top_priority_zones: zones.slice(0, 5),
        recent_alerts: alerts.slice(0, 6),
      };
    },
    getZones: (riskFilter, roadFilter) => {
      let zones = [...state.zones];
      if (riskFilter && riskFilter !== "All") zones = zones.filter((z) => z.risk_level === riskFilter);
      if (roadFilter && roadFilter !== "All") zones = zones.filter((z) => z.road_accessibility === roadFilter);
      return { count: zones.length, zones };
    },
    predict: (payload) => {
      const pred = predictRiskClient(payload);
      const imp = computeImpactClient(
        pred.risk_level,
        payload.population_at_risk,
        payload.vulnerable_population,
        payload.road_accessibility,
        payload.hospitals_count,
        payload.schools_count,
        payload.infrastructure_criticality
      );
      const code = payload.zone_code || `SIM-${Math.random().toString(16).slice(2, 7).toUpperCase()}`;
      const zoneObj = {
        ...payload,
        zone_code: code,
        name: payload.zone_name,
        risk_level: pred.risk_level,
        risk_confidence: pred.confidence,
        risk_probabilities: pred.probabilities,
        impact_score: imp.impact_score,
        priority_tier: imp.priority_tier,
        data_type: "AI Simulation (Demo Mode)",
        updated_at: new Date().toISOString(),
      };
      zoneObj.recommendations = generateRecommendationsClient(zoneObj);

      if (payload.save_to_monitored) {
        const idx = state.zones.findIndex((z) => z.zone_code === code);
        if (idx >= 0) state.zones[idx] = { ...state.zones[idx], ...zoneObj };
        else state.zones.push(zoneObj);
        state.zones = rankZonesClient(state.zones);

        if (pred.risk_level === "High Risk" || pred.risk_level === "Severe Risk") {
          state.alerts.unshift({
            id: state.alerts.length + 101,
            zone_code: code,
            zone_name: payload.zone_name,
            severity: pred.risk_level === "Severe Risk" || payload.road_accessibility === "Blocked" ? "Critical" : "High",
            title: `${pred.risk_level} Simulation Alert - ${payload.zone_name}`,
            message: `Impact Score ${imp.impact_score}/100. ${Number(payload.population_at_risk).toLocaleString()} exposed; roads ${payload.road_accessibility}.`,
            status: "Active",
            data_type: "Demo Simulation",
            created_at: new Date().toISOString(),
          });
        }
      }

      const savedZone = state.zones.find((z) => z.zone_code === code);
      const projectedRank = savedZone
        ? savedZone.priority_rank
        : state.zones.filter((z) => z.impact_score > imp.impact_score).length + 1;

      return {
        zone_code: code,
        zone_name: payload.zone_name,
        data_type: "Demo Simulation (Client-Side)",
        prediction: pred,
        impact_assessment: imp,
        projected_priority_rank: projectedRank,
        recommendations: zoneObj.recommendations,
        saved_to_monitored: payload.save_to_monitored,
      };
    },
    getAlerts: (status) => {
      const list =
        status && status !== "All" ? state.alerts.filter((a) => a.status === status) : state.alerts;
      return { count: list.length, alerts: list };
    },
    acknowledgeAlert: (id) => {
      const found = state.alerts.find((a) => a.id === id);
      if (found) found.status = "Acknowledged";
      return { alert: found };
    },
    getModelMetrics: () => ({
      model_name: "RandomForestClassifier (Demo Snapshot)",
      dataset_label: "Synthetic Flood Demonstration Dataset (1,500 records)",
      accuracy: 0.9133,
      precision_macro: 0.908,
      recall_macro: 0.905,
      f1_macro: 0.906,
      feature_importance: [
        { feature: "water_level_m", importance: 0.342 },
        { feature: "rainfall_intensity_mm_hr", importance: 0.268 },
        { feature: "geo_vulnerability_score", importance: 0.145 },
        { feature: "drainage_condition", importance: 0.104 },
        { feature: "historical_7day_rainfall_mm", importance: 0.086 },
        { feature: "soil_moisture_pct", importance: 0.055 },
      ],
    }),
  };
})();
