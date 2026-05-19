export default function GlobalLoading() {
  return (
    <div className="space-y-6">
      <div className="h-44 animate-pulse rounded-[30px] bg-white/70" />
      <div className="grid gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-[26px] bg-white/70" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-[28px] bg-white/70" />
        <div className="h-80 animate-pulse rounded-[28px] bg-white/70" />
      </div>
    </div>
  );
}
