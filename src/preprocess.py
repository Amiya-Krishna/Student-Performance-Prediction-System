from __future__ import annotations

from dataclasses import dataclass

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


TARGET_COLUMN = "passed"
DROP_COLUMNS = ["student_id", "final_score", "grade_band"]

NUMERIC_FEATURES = [
    "age",
    "prior_gpa",
    "study_hours_per_week",
    "attendance_rate",
    "lms_activity_score",
    "engagement_score",
    "forum_posts",
    "assignments_completed_pct",
    "quiz_average",
    "assignment_average",
    "midterm_score",
    "absences",
]

CATEGORICAL_FEATURES = [
    "gender",
    "socioeconomic_status",
    "parent_education",
    "internet_access",
    "extracurricular",
]


@dataclass(frozen=True)
class PreprocessingConfig:
    target_column: str = TARGET_COLUMN
    drop_columns: tuple[str, ...] = tuple(DROP_COLUMNS)
    numeric_features: tuple[str, ...] = tuple(NUMERIC_FEATURES)
    categorical_features: tuple[str, ...] = tuple(CATEGORICAL_FEATURES)

    @property
    def feature_columns(self) -> list[str]:
        return list(self.numeric_features + self.categorical_features)


def build_preprocessor() -> ColumnTransformer:
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ]
    )


def prepare_features_and_target(df):
    config = PreprocessingConfig()
    X = df[config.feature_columns].copy()
    y = df[config.target_column].copy()
    return X, y
