# API Documentation

Base URL:

```text
http://127.0.0.1:8000
```

Interactive docs:

- `/docs`
- `/redoc`

## Response Format

All endpoints return structured JSON envelopes.

Success:

```json
{
  "status": "success",
  "message": "Human-readable success message.",
  "data": {}
}
```

Error:

```json
{
  "status": "error",
  "message": "Human-readable error message.",
  "data": null
}
```

Validation errors:

```json
{
  "status": "error",
  "message": "Request validation failed.",
  "data": {
    "errors": []
  }
}
```

## Data Contract

### Student Feature Payload

```json
{
  "age": 20,
  "prior_gpa": 3.1,
  "study_hours_per_week": 12,
  "attendance_rate": 84,
  "lms_activity_score": 71,
  "engagement_score": 75,
  "forum_posts": 5,
  "assignments_completed_pct": 86,
  "quiz_average": 79,
  "assignment_average": 81,
  "midterm_score": 74,
  "absences": 4,
  "gender": "Female",
  "socioeconomic_status": "Middle",
  "parent_education": "Bachelor",
  "internet_access": "Yes",
  "extracurricular": "Tech Club"
}
```

## Endpoints

### GET `/health`

Purpose:

- confirm that the API is reachable
- verify whether the model has been loaded

Example request:

```bash
curl http://127.0.0.1:8000/health
```

Example response:

```json
{
  "status": "success",
  "message": "Service health retrieved successfully.",
  "data": {
    "model_loaded": true,
    "model_path": "models/student_performance_xgboost_v20260516081336.joblib",
    "metrics_available": true,
    "status": "healthy"
  }
}
```

### GET `/model-info`

Purpose:

- return model metadata, artifact path, feature groups, and evaluation metrics

Example request:

```bash
curl http://127.0.0.1:8000/model-info
```

Example response:

```json
{
  "status": "success",
  "message": "Model metadata retrieved successfully.",
  "data": {
    "model_name": "student_performance_xgboost",
    "model_version": "v20260516081336",
    "algorithm": "xgboost",
    "trained_on": "data\\sample\\student_performance.csv",
    "model_artifact": "models\\student_performance_xgboost_v20260516081336.joblib",
    "feature_count": 17,
    "numeric_features": [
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
      "absences"
    ],
    "categorical_features": [
      "gender",
      "socioeconomic_status",
      "parent_education",
      "internet_access",
      "extracurricular"
    ],
    "test_metrics": {
      "accuracy": 0.996,
      "f1_score": 0.997979797979798,
      "roc_auc": 0.9949392712550608,
      "confusion_matrix": [[4, 2], [0, 494]]
    },
    "cross_validation_metrics": {
      "cv_accuracy_mean": 0.9890000000000001,
      "cv_accuracy_std": 0.004062019202317962,
      "cv_f1_mean": 0.9944488905924794,
      "cv_f1_std": 0.00205578135052594,
      "cv_roc_auc_mean": 0.9766075949367089,
      "cv_roc_auc_std": 0.02109491297229653
    },
    "risk_threshold_default": 0.5
  }
}
```

### POST `/predict`

Purpose:

- score a single student record
- return pass probability, risk probability, and at-risk decision

Request body:

```json
{
  "student": {
    "age": 19,
    "prior_gpa": 2.4,
    "study_hours_per_week": 7,
    "attendance_rate": 68,
    "lms_activity_score": 39,
    "engagement_score": 44,
    "forum_posts": 1,
    "assignments_completed_pct": 58,
    "quiz_average": 52,
    "assignment_average": 49,
    "midterm_score": 47,
    "absences": 12,
    "gender": "Male",
    "socioeconomic_status": "Low",
    "parent_education": "High School",
    "internet_access": "Yes",
    "extracurricular": "Sports"
  },
  "risk_threshold": 0.5
}
```

Example response:

```json
{
  "status": "success",
  "message": "Prediction generated successfully.",
  "data": {
    "prediction": {
      "pass_probability": 0.354879,
      "risk_probability": 0.645121,
      "at_risk": true,
      "risk_threshold": 0.5
    }
  }
}
```

### POST `/predict-batch`

Purpose:

- score a list of student records in a single request

Request body:

```json
{
  "students": [
    {
      "age": 20,
      "prior_gpa": 3.1,
      "study_hours_per_week": 12,
      "attendance_rate": 84,
      "lms_activity_score": 71,
      "engagement_score": 75,
      "forum_posts": 5,
      "assignments_completed_pct": 86,
      "quiz_average": 79,
      "assignment_average": 81,
      "midterm_score": 74,
      "absences": 4,
      "gender": "Female",
      "socioeconomic_status": "Middle",
      "parent_education": "Bachelor",
      "internet_access": "Yes",
      "extracurricular": "Tech Club"
    }
  ],
  "risk_threshold": 0.5
}
```

Example response:

```json
{
  "status": "success",
  "message": "Batch predictions generated successfully.",
  "data": {
    "count": 1,
    "predictions": [
      {
        "pass_probability": 0.999684,
        "risk_probability": 0.000316,
        "at_risk": false,
        "risk_threshold": 0.5
      }
    ]
  }
}
```

### POST `/explain`

Purpose:

- return an interpretable explanation payload for one student
- currently supports rule-based explanations and a SHAP placeholder mode

Request body:

```json
{
  "student": {
    "age": 20,
    "prior_gpa": 3.1,
    "study_hours_per_week": 14,
    "attendance_rate": 88,
    "lms_activity_score": 74,
    "engagement_score": 79,
    "forum_posts": 6,
    "assignments_completed_pct": 91,
    "quiz_average": 83,
    "assignment_average": 85,
    "midterm_score": 78,
    "absences": 3,
    "gender": "Female",
    "socioeconomic_status": "Middle",
    "parent_education": "Bachelor",
    "internet_access": "Yes",
    "extracurricular": "Tech Club"
  },
  "risk_threshold": 0.5,
  "explanation_mode": "rule_based"
}
```

Example response:

```json
{
  "status": "success",
  "message": "Explanation generated successfully.",
  "data": {
    "prediction": {
      "pass_probability": 0.999684,
      "risk_probability": 0.000316,
      "at_risk": false,
      "risk_threshold": 0.5
    },
    "explanation": {
      "mode": "rule_based",
      "summary": "The student is not currently flagged at risk because the learning and performance signals are generally healthy.",
      "top_factors": [
        {
          "feature": "lms_activity_score",
          "value": 74.0,
          "impact": "positive",
          "detail": "Strong LMS activity reflects regular participation and engagement."
        }
      ]
    }
  }
}
```

## Validation Rules

- `age`: `15` to `35`
- `prior_gpa`: `0.0` to `4.0`
- percentage-like scores: `0` to `100`
- `absences`: `0` to `60`
- `forum_posts`: `0` to `100`
- categorical values must match the allowed enumerations in the API schema

## Error Scenarios

Common cases:

- invalid category values
- missing required fields
- model artifact not available
- backend not fully initialized

Typical status codes:

- `200` success
- `422` validation error
- `500` internal or artifact-loading error
- `503` model unavailable at runtime

## Operational Notes

- `/predict` and `/predict-batch` write inference logs to `logs/predictions.jsonl`
- model metadata is resolved from `models/metrics_report.json`
- the backend loads the model once at startup for performance efficiency
