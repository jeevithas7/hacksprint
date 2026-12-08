"""Application configuration loaded from environment variables with safe defaults."""

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

APP_NAME = os.getenv(
    "APP_NAME",
    "AI-Based Flood Intelligence & Early Emergency Response System",
)
APP_ENV = os.getenv("APP_ENV", "development")
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))

DATABASE_PATH = BASE_DIR / os.getenv("DATABASE_PATH", "database/flood_intelligence.db")
MODEL_PATH = BASE_DIR / os.getenv("MODEL_PATH", "ml_model/model.joblib")
METRICS_PATH = BASE_DIR / os.getenv("METRICS_PATH", "ml_model/metrics.json")
SEED_ZONES_PATH = BASE_DIR / "dataset" / "monitored_zones_seed.json"
SCHEMA_PATH = BASE_DIR / "database" / "schema.sql"

raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5500,http://127.0.0.1:5500,http://localhost:8000,http://127.0.0.1:8000,*",
)
ALLOWED_ORIGINS = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
