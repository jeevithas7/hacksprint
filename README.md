# AI-Based Flood Disaster Management System

## Problem Statement
Floods are among the most frequent and destructive natural disasters, affecting coastal cities, riverfront settlements, and low-lying urban basins. Disaster-management authorities, emergency response teams, and vulnerable residents (such as the elderly, children, and medical-needs households) often struggle during severe rainfall events because traditional weather dashboards only report rainfall or water-level forecasts. Without knowing how many people live in an inundated zone, whether evacuation roads are blocked, or which hospitals and schools are exposed, authorities cannot quickly decide which affected area needs immediate rescue and relief resources first.

## Description
This project is a web-based decision-support platform that follows a structured **DATA → AI → RISK → IMPACT → PRIORITY → ACTION** workflow to help disaster-management teams predict flood risks and prioritize emergency response:

- **Flood Prediction:** A Scikit-learn `RandomForestClassifier` pipeline (`StandardScaler` + `OneHotEncoder`) analyzes rainfall intensity (`mm/hr`), gauge water level (`m`), 7-day historical rainfall (`mm`), geographical vulnerability score (`1–10`), drainage condition (`Good`, `Moderate`, `Poor`, `Saturated`), and soil moisture (`%`) to classify flood risk into `Low Risk`, `Moderate Risk`, `High Risk`, or `Severe Risk`. The model was trained and evaluated on a clearly labeled synthetic dataset (`1,500` records), achieving `89.67%` accuracy and `87.98%` macro F1-score on the held-out 20% synthetic test split.
- **Impact Assessment:** Each zone is evaluated for community and infrastructure exposure—population at risk, vulnerable population, road accessibility (`Accessible`, `Partially Blocked`, `Blocked`), nearby hospitals and schools, and critical infrastructure—producing a transparent `0–100` Composite Impact Score.
- **Risk Prioritization:** Zones are ranked by Composite Impact Score rather than flood probability alone. For example, in the built-in demonstration scenario, **Zone A (Riverside Ward 4)** and **Zone B (Hillside Sector 2)** both have `High Risk` flood probability, but Zone A has `5,000` residents and `Blocked` roads (`82.3/100`, Priority `#3 - Critical`), whereas Zone B has `500` residents and `Accessible` roads (`46.9/100`, Priority `#8 - Elevated`).
- **Emergency Response:** Generates area-specific, advisory decision-support recommendations (rescue boat dispatch, alternative corridors, vulnerable resident evacuation, hospital/shelter protection, and relief kit estimates) alongside active alerts and downloadable PDF situational reports. All recommendations are explicitly labeled as decision-support guidance and not confirmed official emergency orders.

## Key Features
1. **Command Dashboard:** Displays total monitored areas (`12` sample zones), high/severe-risk counts, population potentially affected, immediate assistance areas, a Zone A vs Zone B comparison panel, recent alerts, and Chart.js visualizations.
2. **AI Flood Risk & Impact Simulator:** Lets users enter hydrological and community exposure parameters (or load presets/existing zones) to predict flood risk class probabilities, inspect key hydrological drivers, view model evaluation metrics, and optionally save results to SQLite.
3. **Impact-Based Priority Ranking:** Ranks all monitored areas by Composite Impact Score (`0–100`) with filtering by flood risk level and road accessibility.
4. **Interactive Flood Map:** Uses Leaflet and OpenStreetMap to render color-coded zone markers and flood-perimeter circles with filters (`All Zones`, `High & Severe`, `Blocked Roads`, `Critical Priority`) and a clickable Zone Inspector panel.
5. **Emergency Response Recommendations:** Produces structured, zone-level recommendations covering swift-water rescue, alternative accessible routes, vulnerable-population evacuation, hospital/school protection, and resource staging with a mandatory decision-support disclaimer.
6. **Alerts & Downloadable Reports:** Tracks flood alerts with SQLite-persisted `Acknowledge` status, supports CSV priority table export, and generates downloadable PDF situational reports via `fpdf2`.
7. **Automatic Offline Demo Mode:** Falls back automatically to a client-side simulation engine (`frontend/js/demoData.js`) when the FastAPI backend is unavailable, keeping the dashboard, map, predictions, and printable reports operational.

## Technologies Used
- **Languages:** Python 3.14, HTML5, CSS3, JavaScript
- **Backend & API Framework:** FastAPI, Uvicorn, Pydantic, `python-dotenv` (exposing local REST endpoints `/api/health`, `/api/dashboard`, `/api/zones`, `/api/predict`, `/api/alerts`, `/api/model/metrics`, `/api/demo/reset`, and `/api/reports/pdf`)
- **Machine Learning & Data Processing:** Scikit-learn (`Pipeline`, `ColumnTransformer`, `StandardScaler`, `OneHotEncoder`, `RandomForestClassifier`), Pandas, NumPy, Joblib
- **Database:** SQLite (`database/flood_intelligence.db` initialized from `database/schema.sql`)
- **Frontend Mapping & Charts:** Leaflet.js with OpenStreetMap tiles, Chart.js
- **Reporting & Testing:** `fpdf2` (PDF generation), `pytest` & `httpx` (API and integration tests)
- **Data Provenance Note:** No live external meteorological API is connected in this prototype; all monitored zones and training records use clearly labeled synthetic/sample demonstration datasets.

## Tools Used
- **Git & GitHub:** Source version control, repository hosting, and GitHub Actions Pages workflow (`.github/workflows/pages.yml`)
- **Visual Studio Code & Windows PowerShell:** Code authoring, virtual environment management, and local server execution
- **pytest & httpx:** Automated unit and FastAPI `TestClient` integration testing
- **Node.js:** JavaScript syntax validation (`node --check`) and Demo Mode logic verification
- **Google Chrome (Headless):** UI rendering verification and screenshot capture
- **Render (`render.yaml`):** Backend web-service deployment configuration

## Team Members
| Name | Roll Number | Role |
|---|---|---|
| [Member 1 Name] | [Roll Number 1] | [Role / Contribution] |
| [Member 2 Name] | [Roll Number 2] | [Role / Contribution] |
| [Member 3 Name] | [Roll Number 3] | [Role / Contribution] |
| [Member 4 Name] | [Roll Number 4] | [Role / Contribution] |

## How to Run
1. **Clone the repository and enter the project folder:**
   ```bash
   git clone https://github.com/jeevithas7/hacksprint.git
   cd hacksprint
   ```
2. **Create and activate a Python virtual environment:**
   - Windows (PowerShell):
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - macOS / Linux:
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```
3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Generate the synthetic dataset, train the ML model, and initialize SQLite:**
   ```bash
   python dataset/generate_dataset.py
   python ml_model/train_model.py
   python database/init_db.py
   ```
5. **Run the automated tests:**
   ```bash
   pytest -v
   ```
6. **Start the FastAPI backend server (Terminal 1):**
   ```bash
   uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
   ```
7. **Start the frontend static server (Terminal 2):**
   ```bash
   python -m http.server 5500 -d frontend --bind 127.0.0.1
   ```
8. **Open the application in a browser:**
   - Web Dashboard: `http://127.0.0.1:5500`
   - FastAPI Interactive API Docs: `http://127.0.0.1:8000/docs`
