# Dataset Documentation & Transparency Notice

## Important Notice on Data Provenance
The datasets in this folder (`flood_training_data.csv` and `monitored_zones_seed.json`) are **clearly labeled synthetic and sample demonstration datasets** created for hackathon prototyping and educational decision-support testing.

- **Do NOT treat these values as real-time telemetry or verified historical disaster records.**
- All UI screens, API responses, and PDF reports explicitly tag records with their `data_type` (`Sample Dataset`, `Sample Demonstration Scenario`, or `User / AI Simulation`) to maintain strict transparency.

## 1. Training Dataset (`flood_training_data.csv`)
Generated reproducibly by `dataset/generate_dataset.py` (seed = `42`, `1,500` records).

### Input Features
| Feature | Unit / Values | Description |
|---|---|---|
| `rainfall_intensity_mm_hr` | mm/hr (0–175) | Instantaneous or hourly rainfall intensity |
| `water_level_m` | meters (0.6–11.5) | River/canal gauge water level |
| `historical_7day_rainfall_mm` | mm (5–440) | Cumulative antecedent rainfall over previous 7 days |
| `geo_vulnerability_score` | 1.0–10.0 | Terrain floodplain/elevation vulnerability index |
| `drainage_condition` | `Good`, `Moderate`, `Poor`, `Saturated` | Urban/basin storm drainage capacity |
| `soil_moisture_pct` | % (18–98) | Topsoil saturation percentage |

### Target Variable
- `risk_level`: `Low Risk`, `Moderate Risk`, `High Risk`, `Severe Risk`

## 2. Monitored Zones Seed (`monitored_zones_seed.json`)
Contains 12 realistic river/coastal basin zones (mapped over a coastal metro coordinate grid for OpenStreetMap visualization), including the **Zone A vs Zone B Impact-Prioritization Scenario**:
- **Zone A (Riverside Ward 4):** High flood risk, 5,000 population at risk, roads **Blocked** -> ranked near top priority.
- **Zone B (Hillside Sector 2):** High flood risk, 500 population at risk, roads **Accessible** -> ranked significantly lower.

## 3. Connecting Real Public Datasets or Live APIs
To adapt this platform for real operational deployments, replace or augment the seed/training files with verified sources:
- **USGS Water Services API:** `https://waterservices.usgs.gov/nwis/iv/` (real-time river gauge height)
- **OpenWeatherMap / NOAA / IMD:** live precipitation & forecast feeds (configure `OPENWEATHER_API_KEY` in `.env`)
- **Public Flood Datasets:** Kaggle Flood Prediction Datasets, Copernicus Emergency Management Service (EMS), or National Disaster Management portals.
