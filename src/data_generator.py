from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import pandas as pd


DEFAULT_SEED = 42


def _clip(values: np.ndarray, low: float, high: float) -> np.ndarray:
    return np.clip(values, low, high)


def _round(values: np.ndarray, decimals: int = 2) -> np.ndarray:
    return np.round(values, decimals)


def generate_student_dataset(
    n_samples: int = 2000,
    random_state: int = DEFAULT_SEED,
) -> pd.DataFrame:
    rng = np.random.default_rng(random_state)

    student_id = np.arange(1, n_samples + 1)
    age = rng.integers(17, 25, size=n_samples)
    gender = rng.choice(["Male", "Female", "Non-binary"], size=n_samples, p=[0.48, 0.48, 0.04])
    socioeconomic_status = rng.choice(["Low", "Middle", "High"], size=n_samples, p=[0.28, 0.54, 0.18])
    parent_education = rng.choice(
        ["High School", "Diploma", "Bachelor", "Master"],
        size=n_samples,
        p=[0.30, 0.22, 0.33, 0.15],
    )
    internet_access = rng.choice(["Yes", "No"], size=n_samples, p=[0.9, 0.1])
    extracurricular = rng.choice(["None", "Sports", "Arts", "Tech Club"], size=n_samples, p=[0.34, 0.28, 0.18, 0.20])

    ses_effect = np.select(
        [socioeconomic_status == "Low", socioeconomic_status == "Middle", socioeconomic_status == "High"],
        [-5.0, 0.0, 5.0],
        default=0.0,
    )
    parent_effect = np.select(
        [
            parent_education == "High School",
            parent_education == "Diploma",
            parent_education == "Bachelor",
            parent_education == "Master",
        ],
        [-2.0, 1.0, 3.5, 5.0],
        default=0.0,
    )
    internet_effect = np.where(internet_access == "Yes", 3.0, -6.0)

    baseline_preparedness = rng.normal(55, 10, size=n_samples) + ses_effect + parent_effect + internet_effect
    prior_gpa = _clip((baseline_preparedness / 20) + rng.normal(0.0, 0.25, size=n_samples), 0.0, 4.0)

    study_hours_per_week = _clip(
        rng.normal(12, 4.0, size=n_samples)
        + (prior_gpa - 2.5) * 3.2
        + np.where(extracurricular == "Tech Club", 1.5, 0.0)
        - np.where(extracurricular == "Sports", 0.8, 0.0),
        1.0,
        35.0,
    )

    attendance_rate = _clip(
        rng.normal(78, 10.0, size=n_samples)
        + (prior_gpa - 2.5) * 8.0
        + np.where(extracurricular == "None", 1.5, 0.0)
        + np.where(internet_access == "No", -4.0, 0.0),
        45.0,
        100.0,
    )

    lms_activity_score = _clip(
        0.45 * attendance_rate
        + 1.7 * study_hours_per_week
        + np.where(internet_access == "Yes", 8.0, -10.0)
        + rng.normal(0.0, 8.0, size=n_samples),
        5.0,
        100.0,
    )

    engagement_score = _clip(
        0.60 * lms_activity_score
        + 0.25 * attendance_rate
        + rng.normal(0.0, 7.0, size=n_samples),
        10.0,
        100.0,
    )

    forum_posts = np.rint(
        _clip((engagement_score - 20.0) / 8.0 + rng.normal(0.0, 1.8, size=n_samples), 0.0, 25.0)
    ).astype(int)
    assignments_completed_pct = _clip(
        42.0 + 2.2 * study_hours_per_week + 0.20 * engagement_score + rng.normal(0.0, 6.0, size=n_samples),
        35.0,
        100.0,
    )
    quiz_average = _clip(
        38.0 + 2.0 * study_hours_per_week + 0.12 * attendance_rate + rng.normal(0.0, 7.0, size=n_samples),
        30.0,
        100.0,
    )
    assignment_average = _clip(
        35.0 + 2.1 * study_hours_per_week + 0.22 * assignments_completed_pct + rng.normal(0.0, 6.0, size=n_samples),
        30.0,
        100.0,
    )
    midterm_score = _clip(
        28.0
        + 0.25 * attendance_rate
        + 0.22 * quiz_average
        + 0.16 * assignment_average
        + 3.5 * prior_gpa
        + rng.normal(0.0, 6.0, size=n_samples),
        25.0,
        100.0,
    )

    absences = np.rint(_clip((100.0 - attendance_rate) / 3.2 + rng.normal(0.0, 1.2, size=n_samples), 0.0, 25.0)).astype(int)

    final_score = _clip(
        0.18 * attendance_rate
        + 0.16 * quiz_average
        + 0.18 * assignment_average
        + 0.20 * midterm_score
        + 0.10 * lms_activity_score
        + 0.08 * engagement_score
        + 2.2 * prior_gpa
        - 0.35 * absences
        + rng.normal(0.0, 4.0, size=n_samples),
        0.0,
        100.0,
    )

    grade_band = pd.cut(
        final_score,
        bins=[-np.inf, 50, 60, 75, 90, np.inf],
        labels=["F", "D", "C", "B", "A"],
    ).astype(str)
    passed = (final_score >= 50).astype(int)

    df = pd.DataFrame(
        {
            "student_id": student_id,
            "age": age,
            "gender": gender,
            "socioeconomic_status": socioeconomic_status,
            "parent_education": parent_education,
            "internet_access": internet_access,
            "extracurricular": extracurricular,
            "prior_gpa": _round(prior_gpa),
            "study_hours_per_week": _round(study_hours_per_week),
            "attendance_rate": _round(attendance_rate),
            "lms_activity_score": _round(lms_activity_score),
            "engagement_score": _round(engagement_score),
            "forum_posts": forum_posts,
            "assignments_completed_pct": _round(assignments_completed_pct),
            "quiz_average": _round(quiz_average),
            "assignment_average": _round(assignment_average),
            "midterm_score": _round(midterm_score),
            "absences": absences,
            "final_score": _round(final_score),
            "grade_band": grade_band,
            "passed": passed,
        }
    )
    return df


def save_dataset(
    df: pd.DataFrame,
    output_dir: str | Path = "data/sample",
    file_stem: str = "student_performance",
) -> tuple[Path, Path]:
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    csv_path = output_path / f"{file_stem}.csv"
    parquet_path = output_path / f"{file_stem}.parquet"

    df.to_csv(csv_path, index=False)
    df.to_parquet(parquet_path, index=False)
    return csv_path, parquet_path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate a synthetic student performance dataset.")
    parser.add_argument("--n-samples", type=int, default=2000, help="Number of student records to generate.")
    parser.add_argument("--seed", type=int, default=DEFAULT_SEED, help="Random seed for reproducibility.")
    parser.add_argument("--output-dir", type=str, default="data/sample", help="Directory to store CSV and Parquet files.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    dataset = generate_student_dataset(n_samples=args.n_samples, random_state=args.seed)
    csv_path, parquet_path = save_dataset(dataset, output_dir=args.output_dir)
    print(f"Generated dataset with shape {dataset.shape}")
    print(f"CSV saved to: {csv_path}")
    print(f"Parquet saved to: {parquet_path}")


if __name__ == "__main__":
    main()
