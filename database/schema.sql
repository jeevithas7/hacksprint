-- SQLite Schema for AI-Based Flood Intelligence & Early Emergency Response System

CREATE TABLE IF NOT EXISTS monitored_zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zone_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    district TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,

    -- Hydrological & Environmental Features
    rainfall_intensity_mm_hr REAL NOT NULL,
    water_level_m REAL NOT NULL,
    historical_7day_rainfall_mm REAL NOT NULL,
    geo_vulnerability_score REAL NOT NULL,
    drainage_condition TEXT NOT NULL,
    soil_moisture_pct REAL NOT NULL,

    -- Impact & Infrastructure Parameters
    population_at_risk INTEGER NOT NULL,
    vulnerable_population INTEGER NOT NULL,
    road_accessibility TEXT NOT NULL,
    hospitals_count INTEGER NOT NULL DEFAULT 0,
    schools_count INTEGER NOT NULL DEFAULT 0,
    critical_infrastructure TEXT NOT NULL,
    infrastructure_criticality REAL NOT NULL DEFAULT 5.0,
    alternative_route TEXT NOT NULL,

    -- AI & Decision-Support Outputs
    risk_level TEXT NOT NULL,
    risk_confidence REAL NOT NULL DEFAULT 0.0,
    risk_probabilities_json TEXT NOT NULL DEFAULT '{}',
    impact_score REAL NOT NULL DEFAULT 0.0,
    priority_rank INTEGER NOT NULL DEFAULT 999,
    priority_tier TEXT NOT NULL DEFAULT 'Monitor',
    recommendations_json TEXT NOT NULL DEFAULT '[]',

    -- Provenance & Timestamps
    data_type TEXT NOT NULL DEFAULT 'Sample Dataset',
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS predictions_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zone_code TEXT,
    zone_name TEXT NOT NULL,
    rainfall_intensity_mm_hr REAL NOT NULL,
    water_level_m REAL NOT NULL,
    historical_7day_rainfall_mm REAL NOT NULL,
    geo_vulnerability_score REAL NOT NULL,
    drainage_condition TEXT NOT NULL,
    soil_moisture_pct REAL NOT NULL,
    population_at_risk INTEGER NOT NULL,
    vulnerable_population INTEGER NOT NULL,
    road_accessibility TEXT NOT NULL,
    hospitals_count INTEGER NOT NULL,
    schools_count INTEGER NOT NULL,
    infrastructure_criticality REAL NOT NULL,
    predicted_risk_level TEXT NOT NULL,
    risk_confidence REAL NOT NULL,
    probabilities_json TEXT NOT NULL,
    impact_score REAL NOT NULL,
    priority_tier TEXT NOT NULL,
    data_type TEXT NOT NULL DEFAULT 'AI Simulation',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zone_code TEXT NOT NULL,
    zone_name TEXT NOT NULL,
    severity TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active',
    data_type TEXT NOT NULL DEFAULT 'Sample Dataset',
    created_at TEXT NOT NULL
);
