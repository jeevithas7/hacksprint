"""
ML Training Pipeline for Flood Risk Classification
--------------------------------------------------
Trains a Scikit-learn RandomForestClassifier on the clearly labeled synthetic
flood dataset, evaluates performance (accuracy, precision, recall, F1, confusion matrix),
and exports model artifacts to `ml_model/`.
"""

import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "dataset" / "flood_training_data.csv"
MODEL_DIR = Path(__file__).resolve().parent
MODEL_PATH = MODEL_DIR / "model.joblib"
METRICS_PATH = MODEL_DIR / "metrics.json"
METADATA_PATH = MODEL_DIR / "feature_metadata.json"

NUMERIC_FEATURES = [
    "rainfall_intensity_mm_hr",
    "water_level_m",
    "historical_7day_rainfall_mm",
    "geo_vulnerability_score",
    "soil_moisture_pct",
]
CATEGORICAL_FEATURES = ["drainage_condition"]
TARGET_COL = "risk_level"
RISK_CLASSES = ["Low Risk", "Moderate Risk", "High Risk", "Severe Risk"]


def train_and_evaluate() -> dict:
    """Load synthetic training CSV, fit preprocessing + RandomForest pipeline, and save metrics."""
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Training dataset not found at {DATA_PATH}. Run dataset/generate_dataset.py first."
        )

    df = pd.read_csv(DATA_PATH)
    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET_COL]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC_FEATURES),
            (
                "cat",
                OneHotEncoder(
                    categories=[["Good", "Moderate", "Poor", "Saturated"]],
                    handle_unknown="ignore",
                ),
                CATEGORICAL_FEATURES,
            ),
        ]
    )

    clf = RandomForestClassifier(
        n_estimators=220,
        max_depth=12,
        min_samples_split=4,
        random_state=42,
        class_weight="balanced_subsample",
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", clf),
        ]
    )

    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)

    accuracy = float(accuracy_score(y_test, y_pred))
    precision_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
    recall_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
    cv_scores = cross_val_score(pipeline, X, y, cv=5, scoring="accuracy")

    cm = confusion_matrix(y_test, y_pred, labels=RISK_CLASSES).tolist()
    report = classification_report(y_test, y_pred, labels=RISK_CLASSES, output_dict=True, zero_division=0)

    # Extract readable feature importances
    ohe = pipeline.named_steps["preprocessor"].named_transformers_["cat"]
    cat_feature_names = list(ohe.get_feature_names_out(CATEGORICAL_FEATURES))
    all_feature_names = NUMERIC_FEATURES + cat_feature_names
    importances = pipeline.named_steps["classifier"].feature_importances_

    feature_importance = sorted(
        [
            {"feature": name, "importance": round(float(val), 4)}
            for name, val in zip(all_feature_names, importances)
        ],
        key=lambda item: item["importance"],
        reverse=True,
    )

    # Aggregate drainage importance for cleaner UI display
    drainage_total = sum(
        item["importance"] for item in feature_importance if item["feature"].startswith("drainage_condition_")
    )
    clean_importance = [
        item for item in feature_importance if not item["feature"].startswith("drainage_condition_")
    ]
    clean_importance.append({"feature": "drainage_condition", "importance": round(drainage_total, 4)})
    clean_importance.sort(key=lambda item: item["importance"], reverse=True)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)

    metrics = {
        "model_name": "RandomForestClassifier (Scikit-learn Pipeline)",
        "dataset_label": "Synthetic Flood Demonstration Dataset (Non-Real-Time)",
        "dataset_disclaimer": (
            "Evaluated on held-out 20% split of synthetic demonstration data. "
            "Accuracy reflects synthetic hydrological patterns and is not a guarantee on uncalibrated real-world sensors."
        ),
        "total_records": int(len(df)),
        "train_records": int(len(X_train)),
        "test_records": int(len(X_test)),
        "classes": RISK_CLASSES,
        "accuracy": round(accuracy, 4),
        "precision_macro": round(precision_macro, 4),
        "recall_macro": round(recall_macro, 4),
        "f1_macro": round(f1_macro, 4),
        "cv_accuracy_mean": round(float(np.mean(cv_scores)), 4),
        "cv_accuracy_std": round(float(np.std(cv_scores)), 4),
        "confusion_matrix": {
            "labels": RISK_CLASSES,
            "matrix": cm,
        },
        "per_class_report": {
            cls: {
                "precision": round(float(report[cls]["precision"]), 4),
                "recall": round(float(report[cls]["recall"]), 4),
                "f1_score": round(float(report[cls]["f1-score"]), 4),
                "support": int(report[cls]["support"]),
            }
            for cls in RISK_CLASSES
        },
        "feature_importance": clean_importance,
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }

    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    metadata = {
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "drainage_options": ["Good", "Moderate", "Poor", "Saturated"],
        "risk_classes": RISK_CLASSES,
    }
    with open(METADATA_PATH, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"Model saved to: {MODEL_PATH}")
    print(f"Metrics saved to: {METRICS_PATH}")
    print(f"Test Accuracy: {metrics['accuracy'] * 100:.2f}% | Macro F1: {metrics['f1_macro'] * 100:.2f}%")
    return metrics


if __name__ == "__main__":
    train_and_evaluate()
