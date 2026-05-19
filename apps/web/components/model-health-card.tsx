"use client";

import { fetchModelInfo } from "@/lib/api";
import { ModelInfo } from "@/lib/types";
import { useEffect, useState } from "react";

export function ModelHealthCard() {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetchModelInfo();
        if (active) {
          setModelInfo(response.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load model metadata.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">Model Snapshot</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-950">Serving Health & Quality</h3>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Live API
        </span>
      </div>

      {loading ? (
        <div className="mt-6 animate-pulse space-y-3">
          <div className="h-4 rounded-full bg-slate-200" />
          <div className="h-4 w-4/5 rounded-full bg-slate-200" />
          <div className="h-24 rounded-2xl bg-slate-100" />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error} Start the FastAPI service to populate live model diagnostics.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-950 p-4 text-white">
            <p className="text-sm text-slate-300">Model</p>
            <p className="mt-2 text-lg font-semibold">{modelInfo?.algorithm?.toUpperCase()}</p>
            <p className="mt-1 text-xs text-slate-400">v{modelInfo?.model_version}</p>
          </div>
          <MetricTile label="Accuracy" value={formatMetric(modelInfo?.test_metrics.accuracy)} />
          <MetricTile label="ROC-AUC" value={formatMetric(modelInfo?.test_metrics.roc_auc)} />
        </div>
      )}
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function formatMetric(value: number | undefined) {
  return typeof value === "number" ? `${(value * 100).toFixed(1)}%` : "--";
}
