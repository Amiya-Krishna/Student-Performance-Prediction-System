from __future__ import annotations

import argparse
import json
from pathlib import Path

import pandas as pd
from scipy.stats import ks_2samp

from preprocess import NUMERIC_FEATURES


DEFAULT_ALPHA = 0.05


def load_dataset(path: str | Path) -> pd.DataFrame:
    dataset_path = Path(path)
    if dataset_path.suffix.lower() == ".parquet":
        return pd.read_parquet(dataset_path)
    return pd.read_csv(dataset_path)


def detect_drift(
    reference_df: pd.DataFrame,
    current_df: pd.DataFrame,
    alpha: float = DEFAULT_ALPHA,
) -> dict:
    feature_reports: list[dict] = []

    for feature in NUMERIC_FEATURES:
        reference_values = reference_df[feature].dropna()
        current_values = current_df[feature].dropna()
        statistic, p_value = ks_2samp(reference_values, current_values)

        feature_reports.append(
            {
                "feature": feature,
                "reference_mean": round(float(reference_values.mean()), 6),
                "current_mean": round(float(current_values.mean()), 6),
                "reference_std": round(float(reference_values.std(ddof=0)), 6),
                "current_std": round(float(current_values.std(ddof=0)), 6),
                "ks_statistic": round(float(statistic), 6),
                "p_value": round(float(p_value), 6),
                "drift_detected": bool(p_value < alpha),
            }
        )

    drifted_features = [report["feature"] for report in feature_reports if report["drift_detected"]]
    return {
        "alpha": alpha,
        "reference_rows": int(len(reference_df)),
        "current_rows": int(len(current_df)),
        "total_features_checked": len(NUMERIC_FEATURES),
        "drifted_feature_count": len(drifted_features),
        "drift_detected": bool(drifted_features),
        "drifted_features": drifted_features,
        "feature_reports": feature_reports,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Detect feature drift with the Kolmogorov-Smirnov test.")
    parser.add_argument("--reference-path", required=True, help="Reference dataset path (CSV or Parquet).")
    parser.add_argument("--current-path", required=True, help="Current dataset path (CSV or Parquet).")
    parser.add_argument("--alpha", type=float, default=DEFAULT_ALPHA, help="Significance threshold for drift detection.")
    parser.add_argument("--output-path", default="logs/drift_report.json", help="Path to write the drift report JSON.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    reference_df = load_dataset(args.reference_path)
    current_df = load_dataset(args.current_path)

    report = detect_drift(reference_df, current_df, alpha=args.alpha)

    output_path = Path(args.output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"Drift detected: {report['drift_detected']}")
    print(f"Drifted features: {report['drifted_features']}")
    print(f"Drift report saved to: {output_path}")


if __name__ == "__main__":
    main()
