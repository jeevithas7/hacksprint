# System Architecture

## 1. Core Decision-Support Workflow
```
DATA -> AI -> RISK -> IMPACT -> PRIORITY -> ACTION
```

1. **DATA:** Rainfall intensity (`mm/hr`), gauge water level (`m`), 7-day antecedent rainfall (`mm`), geographical vulnerability (`1-10`), drainage condition (`Good`/`Moderate`/`Poor`/`Saturated`), soil moisture (`%`), population at risk, vulnerable population, road accessibility, hospitals/schools, and critical infrastructure.
2. **AI (`ml_model/`):** Scikit-learn `Pipeline` (`StandardScaler` + `OneHotEncoder` + `RandomForestClassifier`) classifies flood probability into `Low Risk`, `Moderate Risk`, `High Risk`, or `Severe Risk`.
3. **RISK (`backend/ml_service.py`):** Produces class probabilities, confidence score, and explainable hydrological drivers.
4. **IMPACT (`backend/impact_engine.py`):** Calculates a 0–100 Composite Impact Score:
   - Flood Severity Weight (max 35 pts)
   - Population & Vulnerability Exposure (max 28 pts, log-scaled population + vulnerable share)
   - Road Isolation Penalty (max 22 pts, amplifies urgency when roads are `Blocked` or `Partially Blocked`)
   - Critical Infrastructure & Essential Facilities (max 15 pts)
5. **PRIORITY (`backend/database.py`):** Ranks all monitored zones descending by Impact Score (ties broken by road blockage, then population at risk) so **Zone A (5,000 residents, Blocked roads)** always outranks **Zone B (500 residents, Accessible roads)** even when both share `High Risk`.
6. **ACTION (`frontend/` & `backend/pdf_report.py`):** Surfaces interactive Leaflet map markers, Chart.js analytics, actionable decision-support recommendations (clearly labeled as non-official guidance), alerts management, and downloadable PDF reports.

## 2. Folder Structure
- `frontend/` — Static HTML/CSS/JS dashboard (GitHub Pages ready + offline Demo Mode fallback)
- `backend/` — FastAPI REST service, impact engine, ML wrapper, SQLite access, and PDF report builder
- `ml_model/` — Training, evaluation, serialized `model.joblib`, and `metrics.json`
- `dataset/` — Synthetic dataset generator, CSV training data, and monitored zone seed JSON
- `database/` — SQLite `schema.sql`, `init_db.py`, and `flood_intelligence.db`
- `docs/` — Architecture, API reference, GitHub upload, and deployment guides
- `tests/` — Pytest unit and integration suite for ML, impact ranking, API, and PDF generation
- `screenshots/` — Visual verification captures of the live application
