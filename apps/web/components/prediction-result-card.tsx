import { ExplanationData, PredictionData } from "@/lib/types";

type PredictionResultCardProps = {
  prediction: PredictionData | null;
  explanation?: ExplanationData | null;
  loading?: boolean;
  error?: string | null;
};

export function PredictionResultCard({
  prediction,
  explanation,
  loading = false,
  error = null
}: PredictionResultCardProps) {
  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Inference Output</p>
      <h3 className="mt-2 text-xl font-semibold text-slate-950">Student Risk Prediction</h3>

      {loading ? (
        <div className="mt-6 animate-pulse space-y-4">
          <div className="h-20 rounded-3xl bg-slate-100" />
          <div className="h-4 w-4/5 rounded-full bg-slate-100" />
          <div className="h-4 w-3/5 rounded-full bg-slate-100" />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : prediction ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-[24px] bg-slate-950 p-5 text-white">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-300">Risk Probability</p>
                <p className="mt-2 text-4xl font-semibold">{(prediction.risk_probability * 100).toFixed(1)}%</p>
              </div>
              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  prediction.at_risk ? "bg-rose-400/20 text-rose-100" : "bg-emerald-400/20 text-emerald-100"
                }`}
              >
                {prediction.at_risk ? "At Risk" : "Safe"}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <StatPill label="Pass Probability" value={`${(prediction.pass_probability * 100).toFixed(1)}%`} />
              <StatPill label="Threshold" value={`${(prediction.risk_threshold * 100).toFixed(0)}%`} />
            </div>
          </div>

          {explanation ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Why the model responded this way</p>
              <p className="mt-2 text-sm text-slate-600">{explanation.summary}</p>
              <div className="mt-4 grid gap-3">
                {explanation.top_factors.map((item) => (
                  <div key={`${item.feature}-${item.value}`} className="rounded-2xl bg-white p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-slate-900">{formatFeature(item.feature)}</span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.impact === "negative"
                            ? "bg-rose-100 text-rose-700"
                            : item.impact === "positive"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.impact}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
          Submit a student profile to view the model prediction and explanation.
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-300">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function formatFeature(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
