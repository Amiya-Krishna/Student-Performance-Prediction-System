from __future__ import annotations

from typing import Any

import numpy as np
from sklearn.base import clone
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_validate


def evaluate_classification(y_true, y_pred, y_prob) -> dict[str, Any]:
    metrics = {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "f1_score": float(f1_score(y_true, y_pred)),
        "roc_auc": float(roc_auc_score(y_true, y_prob)),
        "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
    }
    return metrics


def cross_validate_model(model, X, y, cv: StratifiedKFold) -> dict[str, float]:
    scoring = {
        "accuracy": "accuracy",
        "f1": "f1",
        "roc_auc": "roc_auc",
    }
    results = cross_validate(model, X, y, cv=cv, scoring=scoring, n_jobs=1)
    return {
        "cv_accuracy_mean": float(np.mean(results["test_accuracy"])),
        "cv_accuracy_std": float(np.std(results["test_accuracy"])),
        "cv_f1_mean": float(np.mean(results["test_f1"])),
        "cv_f1_std": float(np.std(results["test_f1"])),
        "cv_roc_auc_mean": float(np.mean(results["test_roc_auc"])),
        "cv_roc_auc_std": float(np.std(results["test_roc_auc"])),
    }


def fit_and_evaluate(model, X_train, X_test, y_train, y_test) -> tuple[Any, dict[str, Any]]:
    fitted_model = clone(model)
    fitted_model.fit(X_train, y_train)
    y_pred = fitted_model.predict(X_test)
    y_prob = fitted_model.predict_proba(X_test)[:, 1]
    metrics = evaluate_classification(y_test, y_pred, y_prob)
    return fitted_model, metrics
