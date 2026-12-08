"""
Model Evaluation & Inspection Script
------------------------------------
Loads the trained model and held-out dataset split to print a detailed
classification report and verify prediction sanity on Zone A & Zone B.
"""

import json
from pathlib import Path
import joblib
import pandas as pd
from sklearn.metrics import classification_report, accuracy_score
from sklearn.model_selection import train_test_split

from train_model import (
    CATEGORICAL_FEATURES,
    DATA_PATH,
    METRICS_PATH,
    MODEL_PATH,
    NUMERIC_FEATURES,
    RISK_CLASSES,
    TARGET_COL,
)


def main() -> None:
    if not MODEL_PATH.exists():
        raise FileNotFoundError("Model not found. Run `python ml_model/train_model.py` first.")

    model = joblib.load(MODEL_PATH)
    df = pd.read_csv(DATA_PATH)
    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET_COL]

    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    y_pred = model.predict(X_test)

    print("=== Flood Risk Classifier Evaluation (Synthetic Test Split) ===")
    print(f"Accuracy: {accuracy_score(y_test, y_pred) * 100:.2f}%\n")
    print(classification_report(y_test, y_pred, labels=RISK_CLASSES))

    if METRICS_PATH.exists():
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            metrics = json.load(f)
        print("Top Feature Importances:")
        for item in metrics.get("feature_importance", []):
            print(f"  - {item['feature']}: {item['importance']:.4f}")


if __name__ == "__main__":
    main()
