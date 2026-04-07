import {
  Activity,
  Bot,
  Clock3,
  MessageSquareText,
  Radio,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AlertBanner } from "@/components/console/dashboard/AlertBanner";
import { ChannelOverview } from "@/components/console/dashboard/ChannelOverview";
import {
  AttentionCard,
  AutomationRow,
  buildActivityItems,
  formatDuration,
  formatRelativeTime,
  GatewayConnectionGuide,
  InlineActionButton,
  MiniStat,
  PageHeader,
  SectionCard,
  SessionRow,
  SoftEmptyState,
  sortCronByNextRun,
  sortSessionsByUpdate,
  isSessionActive,
} from "@/components/console/dashboard/MissionControlPanels";
import { QuickNavGrid } from "@/components/console/dashboard/QuickNavGrid";
import { SkillOverview } from "@/components/console/dashboard/SkillOverview";
import { StatCard } from "@/components/console/dashboard/StatCard";
import { ErrorState } from "@/components/console/shared/ErrorState";
import { LoadingState } from "@/components/console/shared/LoadingState";
import { useDashboardStore } from "@/store/console-stores/dashboard-store";
import { useOfficeStore } from "@/store/office-store";

export function DashboardPage() {
  const { t } = useTranslation("console");
  const { t: tc } = useTranslation("common");
  const navigate = useNavigate();
  const {
    channelsSummary,
    skillsSummary,
    usage,
    sessions,
    cronTasks,
    agents,
    statusSummary,
    isLoading,
    error,
    lastUpdatedAt,
    refresh,
  } = useDashboardStore();
  const wsStatus = useOfficeStore((s) => s.connectionStatus);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const connectedCount = channelsSummary.filter((channel) => channel.status === "connected").length;
  const errorChannelCount = channelsSummary.filter((channel) => channel.status === "error").length;
  const enabledSkillCount = skillsSummary.filter((skill) => skill.enabled).length;
  const activeSessions = useMemo(
    () => sessions.filter((session) => isSessionActive(session)).sort(sortSessionsByUpdate),
    [sessions],
  );
  const recentSessions = useMemo(() => [...sessions].sort(sortSessionsByUpdate).slice(0, 6), [sessions]);
  const enabledCronTasks = cronTasks.filter((task) => task.enabled);
  const unhealthyCronTasks = cronTasks.filter((task) => task.state?.lastRunStatus === "error" || task.state?.lastError);
  const runningCronTasks = cronTasks.filter((task) => Boolean(task.state?.runningAtMs));
  const nextCronTasks = useMemo(
    () => [...enabledCronTasks].sort(sortCronByNextRun).slice(0, 5),
    [enabledCronTasks],
  );
  const activityItems = useMemo(
    () => buildActivityItems({ sessions, channels: channelsSummary, cronTasks, t }),
    [sessions, channelsSummary, cronTasks, t],
  );

  const attentionItems = useMemo(() => {
    const items: Array<{ id: string; label: string; detail: string; cta: string; onClick: () => void }> = [];

    if (wsStatus !== "connected") {
      items.push({
        id: "gateway",
        label: t("dashboard.attention.gatewayTitle"),
        detail: t("dashboard.attention.gatewayDetail"),
        cta: t("dashboard.actions.openSettings"),
        onClick: () => navigate("/settings"),
      });
    }

    if (errorChannelCount > 0) {
      items.push({
        id: "channels",
        label: t("dashboard.attention.channelsTitle", { count: errorChannelCount }),
        detail: t("dashboard.attention.channelsDetail"),
        cta: t("dashboard.actions.inspectChannels"),
        onClick: () => navigate("/channels"),
      });
    }

    if (unhealthyCronTasks.length > 0) {
      items.push({
        id: "cron",
        label: t("dashboard.attention.cronTitle", { count: unhealthyCronTasks.length }),
        detail: t("dashboard.attention.cronDetail"),
        cta: t("dashboard.actions.openCron"),
        onClick: () => navigate("/cron"),
      });
    }

    const hottestWindow = usage?.providers.flatMap((provider) => provider.windows).sort((a, b) => b.usedPercent - a.usedPercent)[0];
    if (hottestWindow && hottestWindow.usedPercent >= 85) {
      items.push({
        id: "usage",
        label: t("dashboard.attention.usageTitle", { percent: Math.round(hottestWindow.usedPercent) }),
        detail: t("dashboard.attention.usageDetail"),
        cta: t("dashboard.actions.openSettings"),
        onClick: () => navigate("/settings"),
      });
    }

    if (items.length === 0) {
      items.push({
        id: "steady",
        label: t("dashboard.attention.steadyTitle"),
        detail: t("dashboard.attention.steadyDetail"),
        cta: t("dashboard.actions.openChat"),
        onClick: () => navigate("/chat"),
      });
    }

    return items;
  }, [errorChannelCount, navigate, t, unhealthyCronTasks.length, usage?.providers, wsStatus]);

  const primaryProvider = usage?.providers[0];
  const primaryWindow = primaryProvider?.windows[0];
  const usageDisplay = primaryProvider
    ? `${primaryProvider.displayName}: ${primaryWindow?.usedPercent ?? 0}%`
    : t("dashboard.stats.usageEmpty");

  const headerActions = [
    { label: t("dashboard.actions.openChat"), icon: MessageSquareText, onClick: () => navigate("/chat") },
    { label: t("dashboard.actions.inspectAgents"), icon: Bot, onClick: () => navigate("/agents") },
    { label: t("dashboard.actions.openCron"), icon: Clock3, onClick: () => navigate("/cron") },
  ];

  if (isLoading && channelsSummary.length === 0 && sessions.length === 0) {
    const isDisconnected = wsStatus !== "connected" && wsStatus !== "connecting";
    return (
      <div className="space-y-6">
        <PageHeader eyebrow={t("dashboard.header.eyebrow")} title={t("dashboard.title")} description={t("dashboard.description")} onRefresh={refresh} lastUpdatedAt={lastUpdatedAt} actions={headerActions} />
        {isDisconnected ? <GatewayConnectionGuide status={wsStatus} onRetry={refresh} /> : <LoadingState message={t("dashboard.loading")} />}
      </div>
    );
  }

  if (error && channelsSummary.length === 0 && skillsSummary.length === 0 && sessions.length === 0) {
    const isConnectionError = wsStatus !== "connected";
    return (
      <div className="space-y-6">
        <PageHeader eyebrow={t("dashboard.header.eyebrow")} title={t("dashboard.title")} description={t("dashboard.description")} onRefresh={refresh} lastUpdatedAt={lastUpdatedAt} actions={headerActions} />
        {isConnectionError ? <GatewayConnectionGuide status={wsStatus} onRetry={refresh} /> : <ErrorState message={error} onRetry={refresh} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t("dashboard.header.eyebrow")} title={t("dashboard.title")} description={t("dashboard.description")} onRefresh={refresh} loading={isLoading} lastUpdatedAt={lastUpdatedAt} actions={headerActions} />

      {wsStatus !== "connected" && <AlertBanner variant="warning" message={t("dashboard.alerts.gatewayDisconnected")} />}
      {errorChannelCount > 0 && <AlertBanner variant="error" message={t("dashboard.alerts.channelErrors", { count: errorChannelCount })} />}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={MessageSquareText} title={t("dashboard.stats.liveSessions")} value={`${activeSessions.length} / ${sessions.length}`} subtitle={t("dashboard.stats.liveSessionsSubtitle")} color="text-fuchsia-500" />
        <StatCard icon={Clock3} title={t("dashboard.stats.automations")} value={`${enabledCronTasks.length}`} subtitle={t("dashboard.stats.automationsSubtitle", { running: runningCronTasks.length })} color="text-amber-500" />
        <StatCard icon={Radio} title={t("dashboard.stats.channels")} value={`${connectedCount} / ${channelsSummary.length}`} subtitle={t("dashboard.stats.channelsSubtitle", { errors: errorChannelCount })} color="text-emerald-500" />
        <StatCard icon={Zap} title={t("dashboard.stats.usage")} value={usageDisplay} progress={primaryWindow?.usedPercent} subtitle={t("dashboard.stats.usageSubtitle")} color="text-sky-500" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.9fr)]">
        <SectionCard eyebrow={t("dashboard.sections.liveSessionsEyebrow")} title={t("dashboard.sections.liveSessions")} description={t("dashboard.sections.liveSessionsDescription")} action={<InlineActionButton label={t("dashboard.actions.openChat")} onClick={() => navigate("/chat")} />}>
          {recentSessions.length === 0 ? <SoftEmptyState title={t("dashboard.empty.sessionsTitle")} description={t("dashboard.empty.sessionsDescription")} /> : <div className="space-y-3">{recentSessions.map((session) => <SessionRow key={session.key} session={session} />)}</div>}
        </SectionCard>

        <AttentionCard items={attentionItems} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <SectionCard eyebrow={t("dashboard.sections.activityEyebrow")} title={t("dashboard.sections.activity")} description={t("dashboard.sections.activityDescription")}>
          {activityItems.length === 0 ? <SoftEmptyState title={t("dashboard.empty.activityTitle")} description={t("dashboard.empty.activityDescription")} /> : <div className="space-y-3">{activityItems.map((item) => <div key={item.id} className="flex items-start gap-3 rounded-[22px] border border-white/45 bg-white/55 px-4 py-3 dark:border-white/10 dark:bg-white/5"><div className="mt-0.5 rounded-2xl border border-white/45 bg-white/70 p-2 dark:border-white/10 dark:bg-white/10"><item.icon className={`h-4 w-4 ${item.color}`} /></div><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.title}</div><div className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">{formatRelativeTime(tc, item.ts)}</div></div><div className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.description}</div></div></div>)}</div>}
        </SectionCard>

        <SectionCard eyebrow={t("dashboard.sections.automationEyebrow")} title={t("dashboard.sections.automation")} description={t("dashboard.sections.automationDescription")} action={<InlineActionButton label={t("dashboard.actions.openCron")} onClick={() => navigate("/cron")} />}>
          {nextCronTasks.length === 0 ? <SoftEmptyState title={t("dashboard.empty.automationTitle")} description={t("dashboard.empty.automationDescription")} /> : <div className="space-y-3">{nextCronTasks.map((task) => <AutomationRow key={task.id} task={task} />)}</div>}
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <SectionCard eyebrow={t("dashboard.sections.commandEyebrow")} title={t("dashboard.sections.command")} description={t("dashboard.sections.commandDescription")}>
          <QuickNavGrid />
        </SectionCard>

        <SectionCard eyebrow={t("dashboard.sections.systemEyebrow")} title={t("dashboard.sections.system")} description={t("dashboard.sections.systemDescription")}>
          <div className="grid grid-cols-2 gap-3">
            <MiniStat label={t("dashboard.system.agents")} value={`${agents.length}`} icon={Bot} />
            <MiniStat label={t("dashboard.system.skills")} value={`${enabledSkillCount} / ${skillsSummary.length}`} icon={Wrench} />
            <MiniStat label={t("dashboard.system.gateway")} value={statusSummary?.version || tc("status.connected")} icon={Activity} />
            <MiniStat label={t("dashboard.system.uptime")} value={statusSummary?.uptime ? formatDuration(statusSummary.uptime) : t("dashboard.system.uptimeFallback")} icon={Sparkles} />
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ChannelOverview channels={channelsSummary} />
        <SkillOverview skills={skillsSummary} />
      </div>
    </div>
  );
}
