import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface PageStat {
  label: string;
  value: string;
}

interface PageAction {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}

interface PageScaffoldProps {
  eyebrow?: string;
  title: string;
  description: string;
  stats?: PageStat[];
  actions?: PageAction[];
  children: ReactNode;
}

export function PageScaffold({ eyebrow, title, description, stats = [], actions = [], children }: PageScaffoldProps) {
  return (
    <div className="space-y-6 xl:space-y-7">
      <section className="overflow-hidden rounded-[32px] border border-white/45 bg-[linear-gradient(140deg,rgba(255,255,255,0.88),rgba(255,247,240,0.62))] p-5 shadow-[0_28px_80px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-[linear-gradient(140deg,rgba(31,23,39,0.94),rgba(24,18,31,0.84))] xl:p-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            {eyebrow && (
              <div className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: "var(--shell-text-muted)" }}>
                {eyebrow}
              </div>
            )}
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white xl:text-[2rem]">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>

          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((action) => {
                const Icon = action.icon;
                const isPrimary = action.variant === "primary";
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    disabled={action.disabled}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isPrimary
                        ? "bg-slate-900 text-white shadow-[0_16px_35px_rgba(15,23,42,0.2)] hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                        : "border border-white/45 bg-white/72 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {Icon ? <Icon className="h-4 w-4" /> : null}
                    {action.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {stats.length > 0 && (
          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-[24px] border border-white/45 bg-white/62 px-4 py-3 dark:border-white/10 dark:bg-white/6">
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">{stat.label}</div>
                <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{stat.value}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="space-y-6">{children}</div>
    </div>
  );
}
