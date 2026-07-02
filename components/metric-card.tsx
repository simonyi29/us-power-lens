import clsx from "clsx";

type MetricCardProps = {
  label: string;
  value: string;
  hint?: string;
  delta?: string;
  tone?: "neutral" | "good" | "warn" | "risk";
};

const toneClass = {
  neutral: "text-muted",
  good: "text-accent",
  warn: "text-amberline",
  risk: "text-risk"
};

export function MetricCard({ label, value, hint, delta, tone = "neutral" }: MetricCardProps) {
  return (
    <div className="min-h-[112px] rounded-md border border-line bg-white/85 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs font-medium uppercase tracking-[0.12em] text-muted">{label}</div>
        {delta ? (
          <div className={clsx("tabular text-xs font-semibold", toneClass[tone])}>{delta}</div>
        ) : null}
      </div>
      <div className="tabular mt-3 text-2xl font-semibold text-ink">{value}</div>
      {hint ? <div className="mt-2 text-xs leading-5 text-muted">{hint}</div> : null}
    </div>
  );
}
