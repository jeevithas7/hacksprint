# AI-Based Flood Intelligence and Early Emergency Response System (FloodGuard AI)

An AI-powered flood disaster management and decision-support platform built to predict flood risks, assess community and infrastructure impact, prioritize affected regions for emergency intervention, and recommend evacuation and resource allocation measures.

**Core Workflow:**
```
DATA  →  AI  →  RISK  →  IMPACT  →  PRIORITY  →  ACTION
```

> **Transparency & Decision-Support Notice:** This hackathon prototype uses a **clearly labeled synthetic flood dataset** (`1,500` records) and **sample demonstration zones** (`12` zones) combined with Scikit-learn AI predictions. All emergency recommendations are **decision-support guidance only** and are **not confirmed official emergency instructions**.

---

## Screenshots

| Command Dashboard | Flood Risk Prediction (AI) |
|---|---|
| ![Command Dashboard](screenshots/dashboard.png) | ![Risk Prediction](screenshots/prediction.png) |

| Impact & Priority Ranking | Interactive Flood Map |
|---|---|
| ![Impact & Priority](screenshots/prioritization.png) | ![Interactive Flood Map](screenshots/map.png) |

---

## Key Features

### A. Command Dashboard
- Live KPI cards: **Total Monitored Areas**, **High & Severe Risk Areas**, **Population Potentially Affected**, and **Immediate Assistance Areas**.
- **Flood-Risk Distribution** doughnut chart and **Top Priority Impact Scores** bar chart (`Chart.js`).
- **Zone A vs Zone B Scenario Spotlight** illustrating impact-based prioritization.
- Recent flood alerts and priority intervention queue.

### B. AI Flood Risk Prediction
- Scikit-learn `Pipeline` (`StandardScaler` + `OneHotEncoder` + `RandomForestClassifier`) trained on hydrological and terrain features:
  - Rainfall intensity (`mm/hr`)
  - Gauge water level (`m`)
  - 7-day historical rainfall (`mm`)
  - Geographical vulnerability (`1–10`)
  - Drainage condition (`Good`, `Moderate`, `Poor`, `Saturated`)
  - Soil moisture (`%`)
- Predicts **Low Risk**, **Moderate Risk**, **High Risk**, or **Severe Risk** with class probabilities and explainable key drivers.
- Includes a **Model Transparency & Evaluation** panel showing Accuracy (`89.7%`), Precision, Recall, Macro F1, and Feature Importance on the held-out synthetic test split.

### C. Flood Impact Assessment & D. Risk Prioritization
Computes a transparent **Composite Impact Score (0–100)** combining:
1. **Flood Severity Weight (35%)**
2. **Population & Vulnerability Exposure (28%)**
3. **Road Isolation Penalty (22%)**
4. **Critical Infrastructure & Hospitals/Schools (15%)**

#### Important Example Scenario: Zone A vs Zone B
| Zone | Flood Risk | Population at Risk | Road Accessibility | Impact Score | Priority Rank |
|---|---|---|---|---|---|
| **Zone A: Riverside Ward 4** | High Risk | **5,000** | **Blocked** | **82.3 / 100** | **#3 (Critical)** |
| **Zone B: Hillside Sector 2** | High Risk | 500 | Accessible | 46.9 / 100 | **#8 (Elevated)** |

Even though both zones have an identical `High Risk` flood classification, **Zone A** is prioritized far higher because 10× more people are exposed and evacuation roads are blocked.

### E. Interactive Flood Map
- Powered by **Leaflet + OpenStreetMap**.
- Color-coded markers and perimeter circles (`Severe` = Red, `High` = Orange, `Moderate` = Amber, `Low` = Green) with dark navy ring highlights for Critical Priority / Blocked-Road zones.
- Interactive filters and a **Zone Inspector** panel on marker click.

### F. Emergency Response Recommendations
- Generates area-specific guidance for swift-water rescue dispatch, alternative accessible corridors, vulnerable population evacuation, hospital/shelter protection, and estimated relief resource staging.
- Prominently labeled as **decision-support recommendations only**.

### G. Alerts & Downloadable PDF Reports
- Filterable alerts feed with persistent **Acknowledge** tracking in SQLite.
- Server-side **Executive PDF Situational Report** (`fpdf2`) and **Priority Table CSV Export**, plus a printable browser PDF fallback in Demo Mode.

---

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js, Leaflet + OpenStreetMap
- **Backend:** Python, FastAPI, Uvicorn, Pydantic, `fpdf2`
- **Machine Learning:** Python, Pandas, NumPy, Scikit-learn, Joblib
- **Database:** SQLite (`database/flood_intelligence.db`)
- **Deployment:** GitHub Pages (Frontend via `.github/workflows/pages.yml`) + Render (Backend via `render.yaml`)

---

## Project Structure

```text
hacksprint/
├── frontend/                   # Static web dashboard (GitHub Pages + Demo Mode ready)
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── config.js           # Backend URL & runtime settings
│       ├── demoData.js         # Client-side Demo Mode fallback engine
│       ├── api.js              # API client with automatic fallback
│       ├── charts.js           # Chart.js visualizations
│       ├── map.js              # Leaflet interactive map controller
│       └── app.js              # UI state & event controller
├── backend/                    # FastAPI REST service
│   ├── main.py                 # API routes & lifecycle
│   ├── config.py               # Environment config
│   ├── database.py             # SQLite persistence & seeding
│   ├── ml_service.py           # Scikit-learn inference wrapper
│   ├── impact_engine.py        # Impact scoring, ranking & recommendations
│   └── pdf_report.py           # fpdf2 PDF generator
├── ml_model/                   # ML training & evaluation pipeline
│   ├── train_model.py
│   ├── evaluate_model.py
│   ├── model.joblib
│   ├── metrics.json
│   └── feature_metadata.json
├── dataset/                    # Synthetic & sample demonstration data
│   ├── generate_dataset.py
│   ├── flood_training_data.csv
│   ├── monitored_zones_seed.json
│   └── DATASET_README.md
├── database/                   # SQLite schema & initialization
│   ├── schema.sql
│   ├── init_db.py
│   └── flood_intelligence.db
├── docs/                       # Detailed documentation
│   ├── ARCHITECTURE.md
│   ├── API_REFERENCE.md
│   ├── DEPLOYMENT.md
│   └── GITHUB_UPLOAD_GUIDE.md
├── screenshots/                # Application UI screenshots
├── tests/                      # Pytest automated test suite
│   └── test_api_and_ml.py
├── .github/workflows/pages.yml # Automated GitHub Pages deployment
├── render.yaml                 # Render backend deployment blueprint
├── requirements.txt
├── .env.example
└── .gitignore
```

---

## Local Setup & Installation

### 1. Clone & Create Virtual Environment
```bash
git clone https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
cd <REPO_NAME>
python -m venv .venv
```
Activate the virtual environment:
- **Windows (PowerShell):** `.\.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment (Optional)
```bash
cp .env.example .env
```
*(Works out of the box with safe defaults; never commit `.env` or API secrets.)*

### 4. Generate Dataset, Train ML Model & Initialize SQLite
```bash
python dataset/generate_dataset.py
python ml_model/train_model.py
python database/init_db.py
```

### 5. Run Tests
```bash
pytest -v
```

### 6. Start Backend & Frontend
Terminal 1 (Backend on port `8000`):
```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```
Terminal 2 (Frontend on port `5500`):
```bash
python -m http.server 5500 -d frontend --bind 127.0.0.1
```
Open [http://127.0.0.1:5500](http://127.0.0.1:5500) in your browser. Interactive API docs are available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

---

## Deployment & Demo Mode

- **GitHub Upload:** See [docs/GITHUB_UPLOAD_GUIDE.md](docs/GITHUB_UPLOAD_GUIDE.md).
- **Render Backend + GitHub Pages Frontend:** See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
- **Automatic Demo Mode:** If the backend is offline or sleeping on Render Free Tier, the frontend automatically switches to **Demo Mode (Offline Fallback)** so every dashboard chart, prediction simulator, priority table, interactive map, and printable report remains 100% functional during live hackathon judging.
