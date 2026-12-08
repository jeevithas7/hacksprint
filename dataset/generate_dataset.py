"""
Synthetic Flood Risk Dataset Generator (Clearly Labeled Sample Data)
--------------------------------------------------------------------
Generates a realistic, reproducible dataset for training and evaluating the
Flood Risk Classification model. This dataset is synthetic and designed for
hackathon demonstration and decision-support prototyping—NOT real-time sensor
or verified historical disaster records.
"""

from pathlib import Path
import numpy as np
import pandas as pd


RANDOM_SEED = 42
N_SAMPLES = 1500

DRAINAGE_CATEGORIES = ["Good", "Moderate", "Poor", "Saturated"]
DRAINAGE_RISK_WEIGHT = {
    "Good": 0.0,
    "Moderate": 1.2,
    "Poor": 2.4,
    "Saturated": 3.2,
}


def compute_synthetic_risk_label(row: dict, rng: np.random.Generator) -> str:
    """Derive flood risk category from hydrological indicators + realistic noise."""
    rainfall_score = (row["rainfall_intensity_mm_hr"] / 150.0) * 3.5
    water_score = (row["water_level_m"] / 10.0) * 3.8
    history_score = (row["historical_7day_rainfall_mm"] / 400.0) * 1.8
    geo_score = (row["geo_vulnerability_score"] / 10.0) * 2.2
    drainage_score = DRAINAGE_RISK_WEIGHT[row["drainage_condition"]] * 0.65
    soil_score = (row["soil_moisture_pct"] / 100.0) * 1.4

    # Interaction effect: heavy rain + high water level + poor/saturated drainage
    compound_bonus = 0.0
    if row["rainfall_intensity_mm_hr"] > 75 and row["water_level_m"] > 5.5:
        compound_bonus += 1.1
    if row["drainage_condition"] in ("Poor", "Saturated") and row["historical_7day_rainfall_mm"] > 200:
        compound_bonus += 0.8

    # Realistic environmental measurement noise
    noise = rng.normal(0.0, 0.55)
    composite = (
        rainfall_score
        + water_score
        + history_score
        + geo_score
        + drainage_score
        + soil_score
        + compound_bonus
        + noise
    )

    if composite < 4.8:
        return "Low Risk"
    if composite < 7.6:
        return "Moderate Risk"
    if composite < 10.6:
        return "High Risk"
    return "Severe Risk"


def generate_flood_dataset(n_samples: int = N_SAMPLES, seed: int = RANDOM_SEED) -> pd.DataFrame:
    """Create balanced-realistic synthetic flood monitoring records."""
    rng = np.random.default_rng(seed)

    # Sample across varied meteorological regimes so all 4 classes are well represented
    regime = rng.choice(["dry", "moderate", "storm", "extreme"], size=n_samples, p=[0.28, 0.30, 0.25, 0.17])

    rainfall = np.zeros(n_samples)
    water_level = np.zeros(n_samples)
    hist_rainfall = np.zeros(n_samples)
    geo_vuln = np.zeros(n_samples)
    soil_moisture = np.zeros(n_samples)
    drainage = []

    for i, reg in enumerate(regime):
        if reg == "dry":
            rainfall[i] = rng.uniform(0.0, 28.0)
            water_level[i] = rng.uniform(0.6, 3.2)
            hist_rainfall[i] = rng.uniform(5.0, 95.0)
            geo_vuln[i] = rng.uniform(1.0, 5.5)
            soil_moisture[i] = rng.uniform(18.0, 55.0)
            drainage.append(rng.choice(DRAINAGE_CATEGORIES, p=[0.50, 0.35, 0.12, 0.03]))
        elif reg == "moderate":
            rainfall[i] = rng.uniform(20.0, 68.0)
            water_level[i] = rng.uniform(2.5, 5.6)
            hist_rainfall[i] = rng.uniform(60.0, 210.0)
            geo_vuln[i] = rng.uniform(2.5, 7.5)
            soil_moisture[i] = rng.uniform(42.0, 78.0)
            drainage.append(rng.choice(DRAINAGE_CATEGORIES, p=[0.20, 0.45, 0.25, 0.10]))
        elif reg == "storm":
            rainfall[i] = rng.uniform(55.0, 118.0)
            water_level[i] = rng.uniform(4.8, 8.2)
            hist_rainfall[i] = rng.uniform(140.0, 320.0)
            geo_vuln[i] = rng.uniform(4.5, 9.2)
            soil_moisture[i] = rng.uniform(62.0, 92.0)
            drainage.append(rng.choice(DRAINAGE_CATEGORIES, p=[0.08, 0.22, 0.42, 0.28]))
        else:  # extreme
            rainfall[i] = rng.uniform(95.0, 175.0)
            water_level[i] = rng.uniform(6.8, 11.5)
            hist_rainfall[i] = rng.uniform(220.0, 440.0)
            geo_vuln[i] = rng.uniform(6.0, 10.0)
            soil_moisture[i] = rng.uniform(75.0, 98.0)
            drainage.append(rng.choice(DRAINAGE_CATEGORIES, p=[0.02, 0.10, 0.35, 0.53]))

    df = pd.DataFrame(
        {
            "rainfall_intensity_mm_hr": np.round(rainfall, 1),
            "water_level_m": np.round(water_level, 2),
            "historical_7day_rainfall_mm": np.round(hist_rainfall, 1),
            "geo_vulnerability_score": np.round(geo_vuln, 1),
            "drainage_condition": drainage,
            "soil_moisture_pct": np.round(soil_moisture, 1),
        }
    )

    df["risk_level"] = [compute_synthetic_risk_label(row, rng) for row in df.to_dict(orient="records")]
    df["data_source_type"] = "Synthetic Sample Dataset"
    return df


if __name__ == "__main__":
    output_path = Path(__file__).resolve().parent / "flood_training_data.csv"
    dataset = generate_flood_dataset()
    dataset.to_csv(output_path, index=False)
    print(f"Generated {len(dataset)} synthetic records -> {output_path}")
    print("Class distribution:")
    print(dataset["risk_level"].value_counts())
