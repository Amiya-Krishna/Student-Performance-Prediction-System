from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from xgboost import XGBClassifier

from data_generator import DEFAULT_SEED, generate_student_dataset, save_dataset
from evaluate import cross_validate_model, fit_and_evaluate
from preprocess import build_preprocessor, prepare_features_and_target


def load_or_generate_dataset(data_path: str | Path | None, seed: int, n_samples: int) -> Path:
    if data_path:
        path = Path(data_path)
        if path.exists():
            return path

    dataset = generate_student_dataset(n_samples=n_samples, random_state=seed)
    csv_path, _ = save_dataset(dataset)
    return csv_path


def load_dataset(path: Path) -> pd.DataFrame:
    if path.suffix.lower() == ".parquet":
        return pd.read_parquet(path)
    return pd.read_csv(path)


def build_model_pipelines(seed: int) -> dict[str, Pipeline]:
    preprocessor = build_preprocessor()
    return {
        "logistic_regression": Pipeline(
            steps=[
                ("preprocessor", preprocessor),
                ("model", LogisticRegression(max_iter=1000, random_state=seed, class_weight="balanced")),
            ]
        ),
        "random_forest": Pipeline(
            steps=[
                ("preprocessor", build_preprocessor()),
                (
                    "model",
                    RandomForestClassifier(
                        n_estimators=250,
                        max_depth=10,
                        min_samples_leaf=2,
                        random_state=seed,
                        class_weight="balanced",
                        n_jobs=1,
                    ),
                ),
            ]
        ),
        "xgboost": Pipeline(
            steps=[
                ("preprocessor", build_preprocessor()),
                (
                    "model",
                    XGBClassifier(
                        n_estimators=300,
                        max_depth=5,
                        learning_rate=0.05,
                        subsample=0.9,
                        colsample_bytree=0.9,
                        reg_lambda=1.0,
                        min_child_weight=2,
                        objective="binary:logistic",
                        eval_metric="logloss",
                        random_state=seed,
                        n_jobs=1,
                    ),
                ),
            ]
        ),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train ML models for student performance prediction.")
    parser.add_argument("--data-path", type=str, default=None, help="Optional path to CSV or Parquet dataset.")
    parser.add_argument("--n-samples", type=int, default=2000, help="Dataset size if synthetic data needs to be generated.")
    parser.add_argument("--seed", type=int, default=DEFAULT_SEED, help="Random seed for reproducibility.")
    parser.add_argument("--models-dir", type=str, default="models", help="Directory to save trained models and reports.")
    parser.add_argument(
        "--model-version",
        type=str,
        default=None,
        help="Optional explicit model version. Defaults to a UTC timestamp version.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    dataset_path = load_or_generate_dataset(args.data_path, seed=args.seed, n_samples=args.n_samples)
    df = load_dataset(dataset_path)
    model_version = args.model_version or datetime.now(timezone.utc).strftime("v%Y%m%d%H%M%S")

    X, y = prepare_features_and_target(df)
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        stratify=y,
        random_state=args.seed,
    )

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=args.seed)
    model_pipelines = build_model_pipelines(seed=args.seed)

    metrics_report: dict[str, dict] = {}
    trained_models: dict[str, Pipeline] = {}

    for model_name, pipeline in model_pipelines.items():
        cv_metrics = cross_validate_model(pipeline, X_train, y_train, cv=cv)
        fitted_model, test_metrics = fit_and_evaluate(pipeline, X_train, X_test, y_train, y_test)
        metrics_report[model_name] = {
            "cross_validation": cv_metrics,
            "test_set": test_metrics,
        }
        trained_models[model_name] = fitted_model

    models_dir = Path(args.models_dir)
    models_dir.mkdir(parents=True, exist_ok=True)

    final_model_name = "xgboost"
    final_model_filename = f"student_performance_{final_model_name}_{model_version}.joblib"
    final_model_path = models_dir / final_model_filename
    joblib.dump(trained_models[final_model_name], final_model_path)
    latest_model_path = models_dir / "student_performance_xgboost.joblib"
    joblib.dump(trained_models[final_model_name], latest_model_path)

    metrics_path = models_dir / "metrics_report.json"
    with metrics_path.open("w", encoding="utf-8") as file:
        json.dump(
            {
                "seed": args.seed,
                "model_version": model_version,
                "dataset_path": str(dataset_path),
                "final_model": final_model_name,
                "model_artifact": str(final_model_path),
                "latest_model_artifact": str(latest_model_path),
                "metrics": metrics_report,
            },
            file,
            indent=2,
        )

    print(f"Training data loaded from: {dataset_path}")
    for model_name, report in metrics_report.items():
        test_metrics = report["test_set"]
        print(
            f"{model_name}: "
            f"accuracy={test_metrics['accuracy']:.4f}, "
            f"f1={test_metrics['f1_score']:.4f}, "
            f"roc_auc={test_metrics['roc_auc']:.4f}"
        )
    print(f"Versioned model saved to: {final_model_path}")
    print(f"Latest model alias saved to: {latest_model_path}")
    print(f"Metrics report saved to: {metrics_path}")


if __name__ == "__main__":
    main()
