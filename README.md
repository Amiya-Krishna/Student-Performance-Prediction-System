# Student Performance Prediction System

Production-ready machine learning platform for predicting student academic risk, serving model inference through FastAPI, visualizing outcomes in a modern Next.js dashboard, and supporting core MLOps workflows such as versioned artifacts, prediction logging, drift detection, batch inference, and containerized deployment.

## Overview

This project simulates a realistic student success monitoring system that academic institutions could use to identify at-risk students early and trigger targeted intervention plans. It combines:

- synthetic but behaviorally realistic student data generation
- a reproducible supervised ML training pipeline
- a FastAPI inference service for online predictions
- a responsive SaaS-style frontend dashboard
- operational tooling for model versioning, prediction logging, drift detection, and batch scoring

The system is designed to be portfolio-quality and recruiter-friendly, while still running end-to-end as a complete applied ML product.

## Architecture

```text
                        +-------------------------------+
                        |  Synthetic Data Generator     |
                        |  src/data_generator.py        |
                        +---------------+---------------+
                                        |
                                        v
                        +-------------------------------+
                        |  Training Pipeline            |
                        |  src/train.py                 |
                        |  - preprocess.py              |
                        |  - evaluate.py                |
                        +---------------+---------------+
                                        |
                    +-------------------+-------------------+
                    |                                       |
                    v                                       v
       +-----------------------------+         +-----------------------------+
       | Versioned Model Artifacts   |         | Metrics & Metadata          |
       | models/*.joblib             |         | models/metrics_report.json  |
       +--------------+--------------+         +--------------+--------------+
                      |                                       |
                      +-------------------+-------------------+
                                          |
                                          v
                         +-----------------------------------+
                         | FastAPI Inference Service         |
                         | serving/app.py                    |
                         | /predict /predict-batch /explain  |
                         +----------------+------------------+
                                          |
                    +---------------------+---------------------+
                    |                                           |
                    v                                           v
      +-------------------------------+          +-------------------------------+
      | Next.js Frontend Dashboard    |          | Prediction Logging            |
      | apps/web                      |          | logs/predictions.jsonl        |
      +-------------------------------+          +-------------------------------+

                    +--------------------------------------------------+
                    | Offline MLOps Utilities                          |
                    | src/batch_predict.py | src/drift.py              |
                    +--------------------------------------------------+
```

For the full design walkthrough, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Features

- Synthetic student dataset generator with realistic academic correlations
- Reproducible ML pipeline using `ColumnTransformer` and `StratifiedKFold`
- Model benchmarking across Logistic Regression, Random Forest, and XGBoost
- Versioned model artifact saving with latest-model alias
- FastAPI backend with typed validation and structured error responses
- Online prediction logging to JSONL for auditability
- Batch inference pipeline for CSV/Parquet scoring
- Data drift detection via Kolmogorov-Smirnov statistical testing
- Modern Next.js + Tailwind + Recharts SaaS dashboard
- Intervention recommendation UI for low attendance, low marks, and low LMS activity
- Dockerized backend deployment path

## Tech Stack

### Machine Learning

- Python 3.11
- pandas
- NumPy
- scikit-learn
- XGBoost
- SciPy
- joblib
- pyarrow

### Backend

- FastAPI
- Pydantic v2
- Uvicorn

### Frontend

- Next.js 14 App Router
- React 18
- Tailwind CSS
- Recharts
- TypeScript

### MLOps / Ops

- Docker
- JSONL prediction logging
- model metadata tracking
- batch inference utilities
- drift reporting

## Repository Structure

```text
.
├── apps/web/                 # Next.js dashboard
├── data/sample/              # Generated sample datasets
├── logs/                     # Prediction logs and drift reports
├── models/                   # Trained model artifacts + metrics
├── predictions/              # Batch inference outputs
├── serving/app.py            # FastAPI inference service
├── src/
│   ├── data_generator.py
│   ├── preprocess.py
│   ├── evaluate.py
│   ├── train.py
│   ├── logging.py
│   ├── drift.py
│   └── batch_predict.py
├── Dockerfile
└── requirements.txt
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "Student Performance Prediction System"
```

### 2. Create a Python environment

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

macOS/Linux:

```bash
source .venv/bin/activate
```

### 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

### 4. Install frontend dependencies

```bash
cd apps/web
npm install
cd ../..
```

## Run the ML Pipeline

### Generate synthetic data

```bash
python src/data_generator.py --n-samples 2500 --seed 42
```

Outputs:

- `data/sample/student_performance.csv`
- `data/sample/student_performance.parquet`

### Train and save the model

```bash
python src/train.py --seed 42 --n-samples 2500
```

Outputs:

- versioned artifact in `models/`
- latest model alias `models/student_performance_xgboost.joblib`
- metrics report `models/metrics_report.json`

## Run the FastAPI Backend

### Local development

```bash
uvicorn serving.app:app --host 0.0.0.0 --port 8000 --reload
```

Backend URLs:

- API root: `http://127.0.0.1:8000`
- OpenAPI docs: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

### Docker

```bash
docker build -t student-performance-api .
docker run -p 8000:8000 student-performance-api
```

## Run the Frontend

Create an environment file from the example:

```bash
cd apps/web
copy .env.example .env.local
```

Set:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open:

- `http://localhost:3000`

## MLOps Utilities

### Batch inference

```bash
python src/batch_predict.py --input-path data/sample/student_performance.csv --output-path predictions/batch_predictions.csv
```

### Drift detection

```bash
python src/drift.py --reference-path data/sample/student_performance.csv --current-path data/sample/student_performance_shifted.csv --output-path logs/drift_report.json
```

### Prediction logging

Online predictions are appended to:

- `logs/predictions.jsonl`

Each record includes:

- timestamp
- endpoint
- model name and version
- input payload
- output payload
- request metadata

## API Summary

| Endpoint | Method | Purpose |
|---|---|---|
| `/health` | `GET` | Service status and model readiness |
| `/model-info` | `GET` | Model metadata and performance metrics |
| `/predict` | `POST` | Single-student risk prediction |
| `/predict-batch` | `POST` | Batch risk predictions |
| `/explain` | `POST` | Rule-based explanation payload |

Full request and response details are in [API_DOCS.md](./API_DOCS.md).

## Model Results

Final selected model: `XGBoost`  
Model version: `v20260516081336`

### Test Set Performance

| Model | Accuracy | F1-score | ROC-AUC |
|---|---:|---:|---:|
| Logistic Regression | 0.9560 | 0.9772 | 0.9919 |
| Random Forest | 0.9940 | 0.9970 | 0.9963 |
| XGBoost | 0.9960 | 0.9980 | 0.9949 |

### XGBoost Confusion Matrix

```text
[[4, 2],
 [0, 494]]
```

### Cross-Validation Summary for XGBoost

- Mean Accuracy: `0.9890`
- Std Accuracy: `0.0041`
- Mean F1-score: `0.9944`
- Mean ROC-AUC: `0.9766`

For a governance-oriented view of the model, see [MODEL_CARD.md](./MODEL_CARD.md).

## Dashboard Screenshots

Add screenshots here once visuals are captured:

```text
docs/screenshots/dashboard-overview.png
docs/screenshots/student-prediction.png
docs/screenshots/analytics-page.png
```

Placeholder markdown:

```markdown
![Dashboard Overview](docs/screenshots/dashboard-overview.png)
![Student Prediction](docs/screenshots/student-prediction.png)
![Analytics Page](docs/screenshots/analytics-page.png)
```

## Production Readiness Highlights

- reproducible training with fixed random seeds
- typed inference contracts with validation
- structured backend error responses
- containerized serving path
- prediction audit logging
- batch scoring support
- drift detection support
- versioned model artifacts

## Future Improvements

- replace synthetic data with institution-approved real datasets
- add experiment tracking with MLflow or Weights & Biases
- integrate SHAP-based explanations into the API and dashboard
- add CI/CD for test, build, and deployment automation
- add authentication and role-based access to the dashboard
- add monitoring dashboards for latency, throughput, and error rates
- support scheduled retraining and automated champion/challenger evaluation
- implement fairness evaluation across demographic subgroups

## Documentation Index

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [API_DOCS.md](./API_DOCS.md)
- [MODEL_CARD.md](./MODEL_CARD.md)

## License

Use the license appropriate for your portfolio or organization before publishing.

👨‍💻 Author
Amiya Krishna Chaurasiya

GitHub: https://github.com/Amiya-Krishna

LinkedIn: www.linkedin.com/in/amiya-krishna

⭐ Support
If you found this project useful:

⭐ Star the repository
🍴 Fork it
🤝 Contribute
=======
