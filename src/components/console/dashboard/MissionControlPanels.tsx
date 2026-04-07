import {
  ArrowRight,
  Bot,
  Clock3,
  Loader2,
  MessageSquareText,
  Radio,
  RefreshCw,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { ChannelInfo, CronTask, SessionInfo } from "@/gateway/adapter-types";

export const ACTIVE_SESSION_WINDOW_MS = 15 * 60 * 1000;

export interface AttentionItem {
  id: string;
  label: string;
  detail: string;
  cta: string;
  onClick: () => void;
}

export interface ActivityItem {
  id: string;
  ts: number;
  title: string;
  description: string;
  icon: typeof MessageSquareText;
  color: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  onRefresh,
  loading,
  lastUpdatedAt,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  onRefresh: () => void;
  loading?: boolean;
  lastUpdatedAt: number | null;
  actions: Array<{ label: string; icon: typeof MessageSquareText; onClick: () => void }>;
}) {
  const { t } = useTranslation("common");

  return (
    <div
      className="flex flex-wrap items-start justify-between gap-4 rounded-[28px] border p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)]"
      style={{ borderColor: "var(--shell-border)", background: "var(--shell-panel-strong)" }}
    >
      <div className="max-w-2xl">
        <div className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: "var(--shell-text-muted)" }}>
          {eyebrow}
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p>
        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {lastUpdatedAt ? t("console:dashboard.header.lastUpdated", { time: formatAbsolute(lastUpdatedAt) }) : t("status.connecting")}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white/75 dark:text-slate-200 dark:hover:bg-white/10"
              style={{ borderColor: "var(--shell-border)", background: "rgba(255,255,255,0.48)" }}
            >
              <Icon className="h-4 w-4" />
              {action.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-white/70 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/8"
          style={{ borderColor: "var(--shell-border)", background: "rgba(255,255,255,0.5)" }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          {t("actions.refresh")}
        </button>
      </div>
    </div>
  );
}

export function GatewayConnectionGuide({
  status,
  onRetry,
}: {
  status: string;
  onRetry: () => void;
}) {
  const { t } = useTranslation("console");
  const { t: tc } = useTranslation("common");
  const isReconnecting = status === "reconnecting";

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-full max-w-md rounded-[28px] border border-amber-500/30 bg-amber-500/5 p-6 shadow-[0_18px_36px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex items-center gap-3">
          {isReconnecting ? (
            <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
          ) : (
            <WifiOff className="h-8 w-8 text-amber-500" />
          )}
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              {t("dashboard.connectionGuide.title")}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isReconnecting
                ? t("dashboard.connectionGuide.reconnecting")
                : t("dashboard.connectionGuide.subtitle")}
            </p>
          </div>
        </div>

        <ol className="mb-5 space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
          {[t("dashboard.connectionGuide.step1"), t("dashboard.connectionGuide.step2"), t("dashboard.connectionGuide.step3")].map((step, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-600 dark:text-amber-400">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <div className="mb-4 rounded-md bg-gray-900/60 px-3 py-2 font-mono text-xs text-gray-300">
          <p className="text-gray-500"># {t("dashboard.connectionGuide.cmdComment")}</p>
          <p>openclaw-office --token &lt;your-token&gt; --gateway ws://100.x.y.z:18789</p>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="w-full rounded-full bg-amber-500/90 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-500"
        >
          {tc("actions.retry")}
        </button>
      </div>
    </div>
  );
}

export function SectionCard({
  eyebrow,
  title,
  description,
  action,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className="rounded-[28px] border p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)]"
      style={{ borderColor: "var(--shell-border)", background: "var(--shell-panel-strong)" }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
            {eyebrow}
          </div>
          <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function InlineActionButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 rounded-full border border-white/45 bg-white/60 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white/80 dark:border-white/10 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/10"
    >
      {label}
      <ArrowRight className="h-3.5 w-3.5" />
    </button>
  );
}

export function SessionRow({ session }: { session: SessionInfo }) {
  const { t } = useTranslation("console");
  const { t: tc } = useTranslation("common");
  const active = isSessionActive(session);

  return (
    <div className="rounded-[22px] border border-white/45 bg-white/55 px-4 py-3 dark:border-white/10 dark:bg-white/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`} />
            <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {getSessionLabel(session)}
            </div>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>{session.agentId || t("dashboard.sessionRow.unassigned")}</span>
            <span>•</span>
            <span>{t("dashboard.sessionRow.messages", { count: session.messageCount ?? 0 })}</span>
            <span>•</span>
            <span>{formatRelativeTime(tc, getSessionTimestamp(session))}</span>
          </div>
          {(session.model || session.modelProvider) && (
            <div className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              {[session.modelProvider, session.model].filter(Boolean).join(" • ")}
            </div>
          )}
        </div>
        <div className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${active ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-slate-200/70 text-slate-600 dark:bg-white/8 dark:text-slate-400"}`}>
          {active ? t("dashboard.sessionRow.active") : t("dashboard.sessionRow.standby")}
        </div>
      </div>
    </div>
  );
}

export function AttentionCard({ items }: { items: AttentionItem[] }) {
  const { t } = useTranslation("console");

  return (
    <SectionCard
      eyebrow={t("dashboard.sections.attentionEyebrow")}
      title={t("dashboard.sections.attention")}
      description={t("dashboard.sections.attentionDescription")}
    >
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-[22px] border border-white/45 bg-white/55 p-4 dark:border-white/10 dark:bg-white/5"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-2xl border border-white/45 bg-white/70 p-2 dark:border-white/10 dark:bg-white/10">
                <TriangleAlert className="h-4 w-4 text-amber-500" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</div>
                <div className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.detail}</div>
                <button
                  type="button"
                  onClick={item.onClick}
                  className="mt-3 flex items-center gap-1 text-xs font-semibold text-slate-700 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                >
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function AutomationRow({ task }: { task: CronTask }) {
  const { t } = useTranslation("console");
  const hasError = task.state?.lastRunStatus === "error" || task.state?.lastError;
  const isRunning = Boolean(task.state?.runningAtMs);
  const nextRun = task.state?.nextRunAtMs ?? null;

  return (
    <div className="rounded-[22px] border border-white/45 bg-white/55 px-4 py-3 dark:border-white/10 dark:bg-white/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{task.name}</div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {task.description || t("dashboard.automationRow.noDescription")}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {nextRun ? t("dashboard.automationRow.nextRun", { time: formatAbsolute(nextRun) }) : t("dashboard.automationRow.noSchedule")}
          </div>
        </div>
        <div className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${isRunning ? "bg-sky-500/15 text-sky-700 dark:text-sky-300" : hasError ? "bg-red-500/15 text-red-700 dark:text-red-300" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"}`}>
          {isRunning ? t("dashboard.automationRow.running") : hasError ? t("dashboard.automationRow.error") : t("dashboard.automationRow.ready")}
        </div>
      </div>
    </div>
  );
}

export function SoftEmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-[24px] border border-dashed border-white/45 bg-white/35 px-4 py-6 text-center dark:border-white/10 dark:bg-white/4">
      <div className="text-sm font-semibold text-slate-900 dark:text-white">{title}</div>
      <div className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</div>
    </div>
  );
}

export function MiniStat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Bot }) {
  return (
    <div className="rounded-[22px] border border-white/45 bg-white/55 px-4 py-4 dark:border-white/10 dark:bg-white/5">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
        <Icon className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
        {label}
      </div>
      <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

export function isSessionActive(session: SessionInfo): boolean {
  return Date.now() - getSessionTimestamp(session) <= ACTIVE_SESSION_WINDOW_MS;
}

export function getSessionLabel(session: SessionInfo): string {
  return session.label || session.agentId || session.key;
}

export function getSessionTimestamp(session: SessionInfo): number {
  return session.updatedAt ?? session.lastActiveAt ?? session.createdAt ?? 0;
}

export function sortSessionsByUpdate(a: SessionInfo, b: SessionInfo) {
  return getSessionTimestamp(b) - getSessionTimestamp(a);
}

export function sortCronByNextRun(a: CronTask, b: CronTask) {
  const aTime = a.state?.nextRunAtMs ?? Number.MAX_SAFE_INTEGER;
  const bTime = b.state?.nextRunAtMs ?? Number.MAX_SAFE_INTEGER;
  return aTime - bTime;
}

export function buildActivityItems({
  sessions,
  channels,
  cronTasks,
  t,
}: {
  sessions: SessionInfo[];
  channels: ChannelInfo[];
  cronTasks: CronTask[];
  t: (key: string, options?: Record<string, unknown>) => string;
}): ActivityItem[] {
  return [
    ...sessions.map((session) => ({
      id: `session:${session.key}`,
      ts: getSessionTimestamp(session),
      title: getSessionLabel(session),
      description:
        [session.modelProvider, session.model].filter(Boolean).join(" • ") ||
        t("dashboard.activity.sessionFallback", { count: session.messageCount ?? 0 }),
      icon: MessageSquareText,
      color: "text-fuchsia-500",
    })),
    ...channels
      .filter((channel) => Boolean(channel.lastMessageAt))
      .map((channel) => ({
        id: `channel:${channel.id}`,
        ts: channel.lastMessageAt ?? 0,
        title: channel.name,
        description: t("dashboard.activity.channelFallback", { type: channel.type, status: channel.status }),
        icon: Radio,
        color: channel.status === "error" ? "text-red-500" : "text-emerald-500",
      })),
    ...cronTasks
      .filter((task) => Boolean(task.state?.lastRunAtMs || task.state?.nextRunAtMs))
      .map((task) => ({
        id: `cron:${task.id}`,
        ts: task.state?.lastRunAtMs ?? task.state?.nextRunAtMs ?? 0,
        title: task.name,
        description:
          task.state?.lastRunStatus === "error"
            ? task.state?.lastError || t("dashboard.activity.cronError")
            : task.state?.runningAtMs
              ? t("dashboard.activity.cronRunning")
              : t("dashboard.activity.cronHealthy"),
        icon: Clock3,
        color: task.state?.lastRunStatus === "error" ? "text-red-500" : "text-amber-500",
      })),
  ]
    .filter((item) => item.ts > 0)
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 8);
}

export function formatRelativeTime(
  t: (key: string, options?: Record<string, unknown>) => string,
  ts: number,
): string {
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 5) return t("time.justNow");
  if (diff < 60) return t("time.secondsAgo", { count: diff });
  if (diff < 3600) return t("time.minutesAgo", { count: Math.floor(diff / 60) });
  return t("time.hoursAgo", { count: Math.floor(diff / 3600) });
}

export function formatAbsolute(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(ts);
}

export function formatDuration(seconds: number): string {
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)}h`;
  return `${Math.round(seconds / 86400)}d`;
}
