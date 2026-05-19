"use client";

import { featureImportanceMock, riskDistribution } from "@/lib/mock-data";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

export function AnalyticsContent() {
  return (
    <div className="space-y-8">
      <section className="rounded-[30px] bg-hero-grid p-6 shadow-panel sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-sky-700">Analytics Studio</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Explore portfolio risk and model signals in a board-ready SaaS analytics view.
        </h1>
        <p className="mt-4 max-w-3xl text-base text-slate-600">
          Use these visuals to explain cohort exposure, prioritize intervention budgets, and communicate model-driven priorities across academic teams.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Risk Distribution</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">Cohort Segmentation</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={72}
                  outerRadius={104}
                  paddingAngle={5}
                >
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid gap-3">
            {riskDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="text-sm font-medium text-slate-700">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-slate-950">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Feature Signals</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">Importance Overview</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureImportanceMock} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis dataKey="feature" type="category" tickLine={false} axisLine={false} width={100} />
                <Tooltip />
                <Bar dataKey="score" radius={[0, 18, 18, 0]} fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50 p-4 text-sm text-sky-900">
            Mock feature importance is shown here as requested. You can later replace it with SHAP or model-derived importance scores from the backend.
          </div>
        </div>
      </section>
    </div>
  );
}
