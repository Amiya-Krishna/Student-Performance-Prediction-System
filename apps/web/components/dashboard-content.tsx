"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { InterventionPanel } from "@/components/intervention-panel";
import { ModelHealthCard } from "@/components/model-health-card";
import { PredictionResultCard } from "@/components/prediction-result-card";
import { StudentForm } from "@/components/student-form";
import { SummaryCard } from "@/components/summary-card";
import { riskDistribution, studentStatusComparison, summaryMetrics } from "@/lib/mock-data";
import { ExplanationData, PredictionData, StudentPayload } from "@/lib/types";
import { useState } from "react";

export function DashboardContent() {
  const [student, setStudent] = useState<StudentPayload | null>(null);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const [explanation, setExplanation] = useState<ExplanationData | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-8">
      <section className="rounded-[30px] bg-hero-grid p-6 shadow-panel sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-700">SaaS Command Center</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Predict student risk early and route support before outcomes decline.
          </h1>
          <p className="mt-4 text-base text-slate-600">
            A unified academic intelligence dashboard combining model predictions, intervention playbooks, and cohort analytics.
          </p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-4">
        {summaryMetrics.map((metric) => (
          <SummaryCard key={metric.title} {...metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Cohort View</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">At-Risk vs Safe Students</h2>
            </div>
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studentStatusComparison}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} />
                <Bar dataKey="students" radius={[18, 18, 0, 0]}>
                  {studentStatusComparison.map((entry) => (
                    <Cell key={entry.label} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Distribution</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">Live Risk Segments</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={96}
                  paddingAngle={4}
                >
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <StudentForm
          title="Quick Student Assessment"
          description="Enter a student profile to generate an instant risk score from the FastAPI prediction service."
          onRequestStateChange={({ loading: currentLoading, error }) => {
            setLoading(currentLoading);
            if (error) {
              setPrediction(null);
              setExplanation(null);
            }
          }}
          onPrediction={({ student: currentStudent, prediction: currentPrediction, explanation: currentExplanation }) => {
            setLoading(false);
            setStudent(currentStudent);
            setPrediction(currentPrediction);
            setExplanation(currentExplanation);
          }}
        />

        <div className="space-y-6">
          <PredictionResultCard prediction={prediction} explanation={explanation} loading={loading} />
          <InterventionPanel student={student} prediction={prediction} />
        </div>
      </section>

      <ModelHealthCard />
    </div>
  );
}
