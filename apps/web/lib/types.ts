export type StudentPayload = {
  age: number;
  prior_gpa: number;
  study_hours_per_week: number;
  attendance_rate: number;
  lms_activity_score: number;
  engagement_score: number;
  forum_posts: number;
  assignments_completed_pct: number;
  quiz_average: number;
  assignment_average: number;
  midterm_score: number;
  absences: number;
  gender: "Male" | "Female" | "Non-binary";
  socioeconomic_status: "Low" | "Middle" | "High";
  parent_education: "High School" | "Diploma" | "Bachelor" | "Master";
  internet_access: "Yes" | "No";
  extracurricular: "None" | "Sports" | "Arts" | "Tech Club";
};

export type PredictionData = {
  pass_probability: number;
  risk_probability: number;
  at_risk: boolean;
  risk_threshold: number;
};

export type ExplanationItem = {
  feature: string;
  value: string | number;
  impact: "positive" | "negative" | "neutral";
  detail: string;
};

export type ExplanationData = {
  mode: "rule_based" | "shap_placeholder";
  summary: string;
  top_factors: ExplanationItem[];
};

export type ModelInfo = {
  model_name: string;
  model_version: string;
  algorithm: string;
  trained_on: string;
  feature_count: number;
  numeric_features: string[];
  categorical_features: string[];
  test_metrics: {
    accuracy: number;
    f1_score: number;
    roc_auc: number;
    confusion_matrix: number[][];
  };
  cross_validation_metrics: {
    cv_accuracy_mean: number;
    cv_accuracy_std: number;
    cv_f1_mean: number;
    cv_f1_std: number;
    cv_roc_auc_mean: number;
    cv_roc_auc_std: number;
  };
  risk_threshold_default: number;
};

export type ApiEnvelope<T> = {
  status: "success" | "error";
  message: string;
  data: T;
};

export type PredictionResponse = ApiEnvelope<{ prediction: PredictionData }>;
export type BatchPredictionResponse = ApiEnvelope<{
  count: number;
  predictions: PredictionData[];
}>;
export type ExplainResponse = ApiEnvelope<{
  prediction: PredictionData;
  explanation: ExplanationData;
}>;
export type ModelInfoResponse = ApiEnvelope<ModelInfo>;

export const defaultStudent: StudentPayload = {
  age: 20,
  prior_gpa: 3.1,
  study_hours_per_week: 12,
  attendance_rate: 84,
  lms_activity_score: 71,
  engagement_score: 75,
  forum_posts: 5,
  assignments_completed_pct: 86,
  quiz_average: 79,
  assignment_average: 81,
  midterm_score: 74,
  absences: 4,
  gender: "Female",
  socioeconomic_status: "Middle",
  parent_education: "Bachelor",
  internet_access: "Yes",
  extracurricular: "Tech Club"
};
