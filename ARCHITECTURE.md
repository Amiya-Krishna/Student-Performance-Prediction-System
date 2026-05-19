# Architecture

## Purpose

The Student Performance Prediction System is designed as a full-stack applied machine learning product rather than a standalone notebook. Its architecture separates concerns across data generation, training, model serving, frontend visualization, and MLOps support tooling.

## High-Level Design

```text
User / Analyst
     |
     v
Next.js Dashboard
     |
     v
FastAPI Service
     |
     +--> Online inference using trained XGBoost pipeline
     +--> Prediction logging to JSONL
     +--> Metadata lookup from metrics_report.json
     |
     v
Versioned Model Artifacts

Offline workflows
     |
     +--> Synthetic data generation
     +--> Model training and evaluation
     +--> Batch inference
     +--> Drift detection
```

## Core Components

### 1. Data Generation Layer

File:

- `src/data_generator.py`

Responsibilities:

- create synthetic student records with realistic educational signals
- encode behavioral relationships between attendance, study time, LMS activity, and outcomes
- export datasets in both CSV and Parquet formats

Design rationale:

- enables end-to-end development without depending on sensitive student data
- creates a repeatable dataset source for model training, batch inference, and drift experimentation

### 2. Preprocessing Layer

File:

- `src/preprocess.py`

Responsibilities:

- define canonical numeric and categorical feature schema
- build a `ColumnTransformer` with:
  - median imputation + scaling for numeric data
  - frequent-value imputation + one-hot encoding for categorical data

Design rationale:

- keeps training and inference feature handling aligned
- provides a single source of truth for batch inference and serving inputs

### 3. Training and Evaluation Layer

Files:

- `src/train.py`
- `src/evaluate.py`

Responsibilities:

- train benchmark models:
  - Logistic Regression
  - Random Forest
  - XGBoost
- evaluate with:
  - accuracy
  - F1-score
  - ROC-AUC
  - confusion matrix
- run `StratifiedKFold` cross-validation
- persist versioned model artifacts and metadata

Design rationale:

- separates model benchmarking from production serving
- preserves metrics and artifact references for traceability

### 4. Model Artifact and Metadata Layer

Files:

- `models/student_performance_xgboost.joblib`
- `models/student_performance_xgboost_<version>.joblib`
- `models/metrics_report.json`

Responsibilities:

- store versioned production artifacts
- maintain a stable alias path for serving
- expose training metadata such as selected model, dataset path, and evaluation metrics

Design rationale:

- supports simple model versioning without requiring an external model registry
- enables the API and batch tooling to resolve the currently active model

### 5. Serving Layer

File:

- `serving/app.py`

Responsibilities:

- load the trained model once during app startup
- validate requests with Pydantic
- expose inference and metadata endpoints
- generate rule-based explanations
- write prediction logs

Design rationale:

- startup loading reduces repeated disk I/O and avoids per-request initialization overhead
- typed request schemas reduce invalid input risk
- structured responses simplify frontend integration

### 6. Frontend Layer

Directory:

- `apps/web`

Responsibilities:

- present risk summaries and charts
- collect student features via form inputs
- call backend APIs for prediction and explanation
- visualize intervention suggestions and model diagnostics

Design rationale:

- demonstrates end-to-end product thinking
- makes model outputs accessible to non-technical stakeholders

### 7. MLOps Utility Layer

Files:

- `src/logging.py`
- `src/drift.py`
- `src/batch_predict.py`
- `Dockerfile`

Responsibilities:

- log online predictions to `logs/predictions.jsonl`
- compare reference and current numeric feature distributions using the KS test
- score CSV/Parquet files offline in batch mode
- package the backend into a portable container

Design rationale:

- adds operational maturity beyond model training alone
- creates a basic foundation for monitoring and deployment workflows

## Request Lifecycle

### Online Prediction Flow

```text
Frontend form submission
        |
        v
POST /predict or /explain
        |
        v
Pydantic validation
        |
        v
Feature dataframe creation
        |
        v
Versioned XGBoost pipeline inference
        |
        +--> JSON response to client
        |
        +--> JSONL prediction log write
```

### Offline Batch Scoring Flow

```text
Input CSV/Parquet
       |
       v
Load active model from metadata or explicit path
       |
       v
Extract canonical feature set
       |
       v
Predict probabilities and flags
       |
       v
Write enriched output CSV
```

### Drift Detection Flow

```text
Reference dataset + Current dataset
              |
              v
Select numeric feature columns
              |
              v
Run KS test per feature
              |
              v
Produce drift report JSON
```

## Why This Architecture Works

- It is modular: data, training, serving, frontend, and ops concerns are clearly separated.
- It is reproducible: seeds, artifact metadata, and standardized preprocessing keep results consistent.
- It is extensible: the current components can be replaced with real data sources, external registries, or monitoring platforms later.
- It is portfolio-ready: it demonstrates the ability to build an ML system as a product, not just a model.

## Tradeoffs

- Synthetic data accelerates development but does not replace real institutional distributions.
- File-based artifact versioning is lightweight but less robust than a dedicated model registry.
- Rule-based explanations are easy to ship but less faithful than SHAP or other post-hoc explanation methods.
- JSONL logging is simple and transparent, but large-scale production systems would typically stream to a centralized logging platform.

## Recommended Next Evolution

- move artifact storage to cloud object storage or a model registry
- add asynchronous background processing for heavy batch jobs
- introduce metrics monitoring and alerting
- add user authentication and authorization
- adopt CI/CD and automated quality gates
