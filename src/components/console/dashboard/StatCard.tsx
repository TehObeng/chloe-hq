import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string;
  subtitle?: string;
  progress?: number;
  color?: string;
}

export function StatCard({
  icon: Icon,
  title,
  value,
  subtitle,
  progress,
  color = "text-blue-500",
}: StatCardProps) {
  return (
    <div
      className="rounded-[24px] border p-4 shadow-[0_18px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:shadow-[0_18px_40px_rgba(2,6,23,0.24)]"
      style={{
        borderColor: "var(--shell-border)",
        background: "var(--shell-panel-strong)",
      }}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="rounded-2xl border border-white/45 bg-white/65 p-2 dark:border-white/10 dark:bg-white/8">
            <Icon className={`h-4.5 w-4.5 ${color}`} />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">{title}</span>
        </div>
        {progress != null && (
          <span className="rounded-full px-2 py-1 text-[10px] font-semibold tabular-nums"
            style={{ background: "var(--shell-accent-soft)", color: "var(--shell-text-muted)" }}>
            {Math.round(progress)}%
          </span>
        )}
      </div>
      <div className="text-[1.75rem] font-semibold tracking-tight text-gray-900 dark:text-gray-100">{value}</div>
      {subtitle && <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">{subtitle}</p>}
      {progress != null && (
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-black/6 dark:bg-white/8">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, progress))}%`,
              background: "linear-gradient(90deg, var(--shell-accent), var(--shell-gold))",
            }}
          />
        </div>
      )}
    </div>
  );
}
