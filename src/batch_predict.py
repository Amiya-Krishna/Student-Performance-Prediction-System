from __future__ import annotations

import argparse
import json
from pathlib import Path

import joblib
import pandas as pd

from preprocess import PreprocessingConfig


def load_dataset(path: str | Path) -> pd.DataFrame:
    dataset_path = Path(path)
    if dataset_path.suffix.lower() == ".parquet":
        return pd.read_parquet(dataset_path)
    return pd.read_csv(dataset_path)


def resolve_model_path(model_path: str | None, metrics_path: str | Path) -> Path:
    if model_path:
        return Path(model_path)

    metrics_file = Path(metrics_path)
    if metrics_file.exists():
        metadata = json.loads(metrics_file.read_text(encoding="utf-8"))
        artifact_path = metadata.get("model_artifact") or metadata.get("latest_model_artifact")
        if artifact_path:
            return Path(artifact_path)

    return Path("models/student_performance_xgboost.joblib")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run batch inference on student feature CSV data.")
    parser.add_argument("--input-path", required=True, help="Input CSV or Parquet file with student features.")
    parser.add_argument("--output-path", default="predictions/batch_predictions.csv", help="Output CSV file for predictions.")
    parser.add_argument("--model-path", default=None, help="Optional explicit path to a trained joblib model.")
    parser.add_argument("--metrics-path", default="models/metrics_report.json", help="Metrics metadata JSON used to resolve the latest versioned model.")
    parser.add_argument("--risk-threshold", type=float, default=0.5, help="Threshold above which a student is flagged at risk.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    model_path = resolve_model_path(args.model_path, args.metrics_path)
    if not model_path.exists():
        raise FileNotFoundError(f"Model not found at {model_path}")

    model = joblib.load(model_path)
    config = PreprocessingConfig()

    df = load_dataset(args.input_path)
    features_df = df[config.feature_columns].copy()

    probabilities = model.predict_proba(features_df)
    pass_probabilities = probabilities[:, 1]
    risk_probabilities = 1.0 - pass_probabilities

    result_df = df.copy()
    result_df["pass_probability"] = pass_probabilities
    result_df["risk_probability"] = risk_probabilities
    result_df["at_risk"] = risk_probabilities >= args.risk_threshold
    result_df["risk_threshold"] = args.risk_threshold
    result_df["model_path"] = str(model_path)

    output_path = Path(args.output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    result_df.to_csv(output_path, index=False)

    print(f"Batch predictions saved to: {output_path}")
    print(f"Model used: {model_path}")


if __name__ == "__main__":
    main()
