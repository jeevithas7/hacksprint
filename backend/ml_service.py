"""Machine learning inference service for flood risk classification."""

import json
from typing import Any, Dict, List, Optional
import joblib
import pandas as pd

from backend.config import METRICS_PATH, MODEL_PATH

FEATURE_ORDER = [
    "rainfall_intensity_mm_hr",
    "water_level_m",
    "historical_7day_rainfall_mm",
    "geo_vulnerability_score",
    "soil_moisture_pct",
    "drainage_condition",
]


class FloodMLService:
    """Wraps the trained Scikit-learn pipeline and evaluation metrics."""

    def __init__(self) -> None:
        self._model = None
        self._metrics: Optional[Dict[str, Any]] = None

    def load(self) -> None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Trained ML model missing at {MODEL_PATH}. Run `python ml_model/train_model.py`."
            )
        self._model = joblib.load(MODEL_PATH)
        if METRICS_PATH.exists():
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                self._metrics = json.load(f)

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def get_metrics(self) -> Dict[str, Any]:
        if self._metrics is None and METRICS_PATH.exists():
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                self._metrics = json.load(f)
        return self._metrics or {}

    def predict(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Predict flood risk class, probabilities, and explainable key drivers."""
        if self._model is None:
            self.load()

        input_row = {
            "rainfall_intensity_mm_hr": float(payload["rainfall_intensity_mm_hr"]),
            "water_level_m": float(payload["water_level_m"]),
            "historical_7day_rainfall_mm": float(payload["historical_7day_rainfall_mm"]),
            "geo_vulnerability_score": float(payload["geo_vulnerability_score"]),
            "soil_moisture_pct": float(payload.get("soil_moisture_pct", 70.0)),
            "drainage_condition": str(payload["drainage_condition"]),
        }

        df = pd.DataFrame([input_row], columns=FEATURE_ORDER)
        predicted_class = str(self._model.predict(df)[0])
        proba_values = self._model.predict_proba(df)[0]
        classes = [str(c) for c in self._model.classes_]
        probabilities = {cls: round(float(prob), 4) for cls, prob in zip(classes, proba_values)}
        confidence = round(float(probabilities.get(predicted_class, max(proba_values))), 4)

        drivers = self._explain_drivers(input_row)
        return {
            "risk_level": predicted_class,
            "confidence": confidence,
            "probabilities": probabilities,
            "key_drivers": drivers,
        }

    @staticmethod
    def _explain_drivers(row: Dict[str, Any]) -> List[str]:
        drivers: List[str] = []
        if row["water_level_m"] >= 6.5:
            drivers.append(f"Critical gauge water level ({row['water_level_m']} m)")
        elif row["water_level_m"] >= 4.5:
            drivers.append(f"Elevated water level ({row['water_level_m']} m)")

        if row["rainfall_intensity_mm_hr"] >= 80:
            drivers.append(f"Intense rainfall ({row['rainfall_intensity_mm_hr']} mm/hr)")
        elif row["rainfall_intensity_mm_hr"] >= 45:
            drivers.append(f"Moderate-to-heavy rainfall ({row['rainfall_intensity_mm_hr']} mm/hr)")

        if row["historical_7day_rainfall_mm"] >= 200:
            drivers.append(f"High 7-day antecedent rainfall ({row['historical_7day_rainfall_mm']} mm)")

        if row["drainage_condition"] in ("Poor", "Saturated"):
            drivers.append(f"{row['drainage_condition']} drainage capacity")

        if row["geo_vulnerability_score"] >= 7.0:
            drivers.append(f"High geographical vulnerability ({row['geo_vulnerability_score']}/10)")

        if row["soil_moisture_pct"] >= 80:
            drivers.append(f"High soil saturation ({row['soil_moisture_pct']}%)")

        if not drivers:
            drivers.append("Hydrological indicators within normal/low thresholds")
        return drivers


ml_service = FloodMLService()
