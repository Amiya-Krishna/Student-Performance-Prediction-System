type SummaryCardProps = {
  title: string;
  value: string;
  detail: string;
  accent: string;
};

export function SummaryCard({ title, value, detail, accent }: SummaryCardProps) {
  return (
    <div className={`rounded-[26px] border border-white/60 bg-gradient-to-br ${accent} p-5 shadow-panel`}>
      <p className="text-sm font-medium text-slate-600">{title}</p>
      <h3 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">{value}</h3>
      <p className="mt-2 text-sm text-slate-600">{detail}</p>
    </div>
  );
}
