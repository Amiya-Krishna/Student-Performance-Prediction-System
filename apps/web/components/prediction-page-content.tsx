"use client";

import { InterventionPanel } from "@/components/intervention-panel";
import { PredictionResultCard } from "@/components/prediction-result-card";
import { StudentForm } from "@/components/student-form";
import { ExplanationData, PredictionData, StudentPayload } from "@/lib/types";
import { useState } from "react";

export function PredictionPageContent() {
  const [student, setStudent] = useState<StudentPayload | null>(null);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [explanation, setExplanation] = useState<ExplanationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <section className="rounded-[30px] bg-slate-950 p-6 text-white shadow-panel sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-300">Student Inference</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Individual prediction workspace for high-confidence intervention decisions.
        </h1>
        <p className="mt-4 max-w-3xl text-base text-slate-300">
          Submit a student profile, receive the risk probability from the ML model, and review the explanation and action plan side by side.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <StudentForm
          title="Student Prediction Request"
          description="This form posts directly to the FastAPI `/predict` and `/explain` endpoints."
          submitLabel="Predict Student Risk"
          onRequestStateChange={({ loading: currentLoading, error: currentError }) => {
            setLoading(currentLoading);
            setError(currentError);
            if (currentError) {
              setPrediction(null);
              setExplanation(null);
            }
          }}
          onPrediction={({ student: currentStudent, prediction: currentPrediction, explanation: currentExplanation }) => {
            setStudent(currentStudent);
            setPrediction(currentPrediction);
            setExplanation(currentExplanation);
            setError(null);
          }}
        />
        <div className="space-y-6">
          <PredictionResultCard prediction={prediction} explanation={explanation} loading={loading} error={error} />
          <InterventionPanel student={student} prediction={prediction} />
        </div>
      </section>
    </div>
  );
}
