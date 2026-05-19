import {
  BatchPredictionResponse,
  ExplainResponse,
  ModelInfoResponse,
  PredictionResponse,
  StudentPayload
} from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.message ??
      payload?.detail ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export async function fetchModelInfo(): Promise<ModelInfoResponse> {
  const response = await fetch(`${API_BASE_URL}/model-info`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json"
    },
    cache: "no-store"
  });

  return parseResponse<ModelInfoResponse>(response);
}

export async function predictStudent(student: StudentPayload): Promise<PredictionResponse> {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      student
    })
  });

  return parseResponse<PredictionResponse>(response);
}

export async function predictBatch(students: StudentPayload[]): Promise<BatchPredictionResponse> {
  const response = await fetch(`${API_BASE_URL}/predict-batch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      students
    })
  });

  return parseResponse<BatchPredictionResponse>(response);
}

export async function explainStudent(student: StudentPayload): Promise<ExplainResponse> {
  const response = await fetch(`${API_BASE_URL}/explain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      student,
      explanation_mode: "rule_based"
    })
  });

  return parseResponse<ExplainResponse>(response);
}
