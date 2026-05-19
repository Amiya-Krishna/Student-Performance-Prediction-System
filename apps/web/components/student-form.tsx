"use client";

import { explainStudent, predictStudent } from "@/lib/api";
import { defaultStudent, ExplanationData, PredictionData, StudentPayload } from "@/lib/types";
import { ChangeEvent, useMemo, useState } from "react";

type StudentFormProps = {
  title: string;
  description: string;
  submitLabel?: string;
  onRequestStateChange?: (state: { loading: boolean; error: string | null }) => void;
  onPrediction?: (args: {
    student: StudentPayload;
    prediction: PredictionData;
    explanation: ExplanationData;
  }) => void;
};

const inputClassName =
  "mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100";

export function StudentForm({
  title,
  description,
  submitLabel = "Run Prediction",
  onRequestStateChange,
  onPrediction
}: StudentFormProps) {
  const [student, setStudent] = useState<StudentPayload>(defaultStudent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericFields = useMemo(
    () => [
      { key: "age", label: "Age", min: 15, max: 35, step: 1 },
      { key: "prior_gpa", label: "Prior GPA", min: 0, max: 4, step: 0.1 },
      { key: "study_hours_per_week", label: "Study Hours / Week", min: 0, max: 60, step: 1 },
      { key: "attendance_rate", label: "Attendance Rate", min: 0, max: 100, step: 1 },
      { key: "lms_activity_score", label: "LMS Activity", min: 0, max: 100, step: 1 },
      { key: "engagement_score", label: "Engagement Score", min: 0, max: 100, step: 1 },
      { key: "forum_posts", label: "Forum Posts", min: 0, max: 100, step: 1 },
      { key: "assignments_completed_pct", label: "Assignments Completed %", min: 0, max: 100, step: 1 },
      { key: "quiz_average", label: "Quiz Average", min: 0, max: 100, step: 1 },
      { key: "assignment_average", label: "Assignment Average", min: 0, max: 100, step: 1 },
      { key: "midterm_score", label: "Midterm Score", min: 0, max: 100, step: 1 },
      { key: "absences", label: "Absences", min: 0, max: 60, step: 1 }
    ] as const,
    []
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    onRequestStateChange?.({ loading: true, error: null });

    try {
      const [predictionResponse, explanationResponse] = await Promise.all([
        predictStudent(student),
        explainStudent(student)
      ]);

      onPrediction?.({
        student,
        prediction: predictionResponse.data.prediction,
        explanation: explanationResponse.data.explanation
      });
      onRequestStateChange?.({ loading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Prediction request failed.";
      setError(message);
      onRequestStateChange?.({ loading: false, error: message });
    } finally {
      setLoading(false);
    }
  }

  function handleNumberChange(
    event: ChangeEvent<HTMLInputElement>,
    field: keyof StudentPayload
  ) {
    const numericValue = Number(event.target.value);
    setStudent((current) => ({
      ...current,
      [field]: Number.isNaN(numericValue) ? 0 : numericValue
    }));
  }

  function handleSelectChange(
    event: ChangeEvent<HTMLSelectElement>,
    field: keyof StudentPayload
  ) {
    setStudent((current) => ({
      ...current,
      [field]: event.target.value
    }));
  }

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Prediction Workspace</p>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h2>
        <p className="text-sm text-slate-600">{description}</p>
      </div>

      <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
        <div>
          <p className="text-sm font-semibold text-slate-900">Academic Signals</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {numericFields.map((field) => (
              <label key={field.key} className="block">
                <span className="text-sm font-medium text-slate-700">{field.label}</span>
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={student[field.key]}
                  onChange={(event) => handleNumberChange(event, field.key)}
                  className={inputClassName}
                />
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Student Profile</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SelectField
              label="Gender"
              value={student.gender}
              onChange={(event) => handleSelectChange(event, "gender")}
              options={["Male", "Female", "Non-binary"]}
            />
            <SelectField
              label="Socioeconomic Status"
              value={student.socioeconomic_status}
              onChange={(event) => handleSelectChange(event, "socioeconomic_status")}
              options={["Low", "Middle", "High"]}
            />
            <SelectField
              label="Parent Education"
              value={student.parent_education}
              onChange={(event) => handleSelectChange(event, "parent_education")}
              options={["High School", "Diploma", "Bachelor", "Master"]}
            />
            <SelectField
              label="Internet Access"
              value={student.internet_access}
              onChange={(event) => handleSelectChange(event, "internet_access")}
              options={["Yes", "No"]}
            />
            <SelectField
              label="Extracurricular"
              value={student.extracurricular}
              onChange={(event) => handleSelectChange(event, "extracurricular")}
              options={["None", "Sports", "Arts", "Tech Club"]}
            />
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Scoring Student..." : submitLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              setStudent(defaultStudent);
              setError(null);
              onRequestStateChange?.({ loading: false, error: null });
            }}
            className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reset Fields
          </button>
        </div>
      </form>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <select value={value} onChange={onChange} className={inputClassName}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
