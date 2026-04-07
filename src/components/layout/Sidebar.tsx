import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AgentDetailPanel } from "@/components/panels/AgentDetailPanel";
import { EventTimeline } from "@/components/panels/EventTimeline";
import { MetricsPanel } from "@/components/panels/MetricsPanel";
import { SubAgentPanel } from "@/components/panels/SubAgentPanel";
import { CollapsibleSection } from "@/components/shared/CollapsibleSection";
import { SvgAvatar } from "@/components/shared/SvgAvatar";
import type { AgentVisualStatus } from "@/gateway/types";
import { useSidebarLayout } from "@/hooks/useSidebarLayout";
import { STATUS_COLORS } from "@/lib/constants";
import { useOfficeStore } from "@/store/office-store";

type FilterTag = "all" | "active" | "idle" | "error";

export function Sidebar() {
  const { t } = useTranslation("layout");
  const agents = useOfficeStore((s) => s.agents);
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const collapsed = useOfficeStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useOfficeStore((s) => s.setSidebarCollapsed);

  const { getSection, toggleSection, setSectionHeight } = useSidebarLayout();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterTag>("all");

  const agentList = useMemo(() => {
    let list = Array.from(agents.values()).filter((a) => !a.isPlaceholder);

    if (search) {
      const q = search.toLowerCase();
      list = list.filter((a) => a.name.toLowerCase().includes(q));
    }

    if (filter === "active") {
      list = list.filter((a) => a.status !== "idle" && a.status !== "offline");
    } else if (filter === "idle") {
      list = list.filter((a) => a.status === "idle");
    } else if (filter === "error") {
      list = list.filter((a) => a.status === "error");
    }

    return list;
  }, [agents, search, filter]);

  const subAgents = useMemo(
    () => Array.from(agents.values()).filter((a) => a.isSubAgent && !a.isPlaceholder),
    [agents],
  );

  const filterTags: { key: FilterTag; label: string }[] = [
    { key: "all", label: t("sidebar.filters.all") },
    { key: "active", label: t("sidebar.filters.active") },
    { key: "idle", label: t("sidebar.filters.idle") },
    { key: "error", label: t("sidebar.filters.error") },
  ];

  if (collapsed) {
    return (
      <aside
        className="flex w-16 flex-col items-center border-l py-4"
        style={{ borderColor: "var(--shell-border)", background: "var(--shell-panel)" }}
      >
        <button
          onClick={() => setSidebarCollapsed(false)}
          className="rounded-2xl border border-white/40 bg-white/70 p-2.5 text-gray-400 shadow-sm hover:text-gray-700 dark:border-white/8 dark:bg-white/5 dark:hover:text-gray-200"
          title={t("sidebar.expand")}
        >
          ◀
        </button>
      </aside>
    );
  }

  const metricsSection = getSection("metrics");
  const agentsSection = getSection("agents");
  const subAgentsSection = getSection("subAgents");
  const detailSection = getSection("detail");
  const timelineSection = getSection("timeline");

  return (
    <aside
      className="flex w-[360px] flex-col border-l backdrop-blur-xl"
      style={{ borderColor: "var(--shell-border)", background: "var(--shell-panel)" }}
    >
      <div className="border-b px-5 py-5" style={{ borderColor: "var(--shell-border)" }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--shell-text-muted)" }}>
              HQ Context
            </span>
            <div className="mt-1 text-xl font-semibold text-gray-900 dark:text-gray-100">{selectedAgentId ? "Focused presence" : "Calm situational view"}</div>
            <p className="mt-2 text-sm leading-6" style={{ color: "var(--shell-text-muted)" }}>
              Bigger, quieter surfaces for agent focus, health, and timeline context.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/70 px-3 py-1.5 text-gray-600 dark:bg-white/8 dark:text-gray-300">{agentList.length} visible</span>
              <span className="rounded-full bg-white/70 px-3 py-1.5 text-gray-600 dark:bg-white/8 dark:text-gray-300">{subAgents.length} sub-agents</span>
            </div>
          </div>

          <button
            onClick={() => setSidebarCollapsed(true)}
            className="rounded-full border border-white/40 bg-white/70 p-2 text-gray-400 hover:text-gray-600 dark:border-white/8 dark:bg-white/5 dark:hover:text-gray-200"
            title={t("sidebar.collapse")}
          >
            ▶
          </button>
        </div>
      </div>

      {/* Sidebar header */}
      <div className="flex h-10 shrink-0 items-center justify-between px-5 pt-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Mission presence
        </span>
        <button
          type="button"
          className="rounded-full px-2.5 py-1 text-[10px] font-medium"
          style={{ background: "var(--shell-accent-soft)", color: "var(--shell-text-muted)" }}
        >
          live
        </button>
      </div>

      {/* Metrics section — collapsed by default */}
      <CollapsibleSection
        id="metrics"
        title={t("sidebar.metricsTitle")}
        collapsed={metricsSection.collapsed}
        onToggle={() => toggleSection("metrics")}
        height={metricsSection.height}
        onHeightChange={(h) => setSectionHeight("metrics", h)}
        minHeight={120}
        maxHeight={400}
      >
        <MetricsPanel />
      </CollapsibleSection>

      {/* Agent list — primary section, takes remaining space */}
      <CollapsibleSection
        id="agents"
        title={t("sidebar.agentList")}
        collapsed={agentsSection.collapsed}
        onToggle={() => toggleSection("agents")}
        height={agentsSection.height}
        onHeightChange={(h) => setSectionHeight("agents", h)}
        minHeight={100}
        maxHeight={600}
        flex
        badge={agentList.length}
        headerExtra={<AgentSearchBadge filter={filter} filterTags={filterTags} />}
      >
        <div className="border-b px-4 py-3" style={{ borderColor: "var(--shell-border)" }}>
          <input
            type="text"
            placeholder={t("sidebar.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-[20px] border px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none transition focus:ring-2 dark:text-gray-200 dark:placeholder-gray-500"
            style={{
              borderColor: "var(--shell-border)",
              background: "rgba(255,255,255,0.68)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
            }}
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {filterTags.map((tag) => (
              <button
                key={tag.key}
                onClick={() => setFilter(tag.key)}
                className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                  filter === tag.key
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "bg-white/70 text-gray-500 hover:bg-white dark:bg-white/8 dark:text-gray-400 dark:hover:bg-white/12"
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="space-y-2 px-2 pb-2 pt-2">
          {agentList.map((agent) => (
            <button
              key={agent.id}
              onClick={() => selectAgent(agent.id)}
              className={`flex w-full items-center gap-3 rounded-[24px] border px-4 py-3.5 text-left transition-colors hover:bg-white/80 dark:hover:bg-white/10 ${
                selectedAgentId === agent.id
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm dark:border-white dark:bg-white dark:text-slate-950"
                  : "border-white/50 bg-white/55 dark:border-white/8 dark:bg-white/5"
              }`}
            >
              <SvgAvatar agentId={agent.id} size={24} />
              <div className="min-w-0 flex-1">
                <div className={`truncate text-sm font-medium ${selectedAgentId === agent.id ? "text-current" : "text-gray-800 dark:text-gray-200"}`}>
                  {agent.name}
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: STATUS_COLORS[agent.status as AgentVisualStatus],
                    }}
                  />
                  <span className={`text-[10px] ${selectedAgentId === agent.id ? "text-current/75" : "text-gray-500 dark:text-gray-400"}`}>
                    {t(`common:agent.statusLabels.${agent.status}`)}
                  </span>
                  <span className={`text-[10px] ${selectedAgentId === agent.id ? "text-current/55" : "text-gray-400 dark:text-gray-500"}`}>
                    · {timeAgo(t, agent.lastActiveAt)}
                  </span>
                </div>
              </div>
            </button>
          ))}
          </div>
          {agentList.length === 0 && (
            <div className="px-3 py-4 text-center text-xs text-gray-400 dark:text-gray-500">
              {t("common:empty.noMatchingAgents")}
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* Sub-agents — only visible when there are sub-agents */}
      {subAgents.length > 0 && (
        <CollapsibleSection
          id="subAgents"
          title={t("sidebar.subAgents")}
          collapsed={subAgentsSection.collapsed}
          onToggle={() => toggleSection("subAgents")}
          height={subAgentsSection.height}
          onHeightChange={(h) => setSectionHeight("subAgents", h)}
          minHeight={60}
          maxHeight={300}
          badge={subAgents.length}
        >
          <SubAgentPanel />
        </CollapsibleSection>
      )}

      {/* Agent detail — only visible when an agent is selected */}
      {selectedAgentId && (
        <CollapsibleSection
          id="detail"
          title={t("sidebar.agentDetail")}
          collapsed={detailSection.collapsed}
          onToggle={() => toggleSection("detail")}
          height={detailSection.height}
          onHeightChange={(h) => setSectionHeight("detail", h)}
          minHeight={80}
          maxHeight={400}
        >
          <AgentDetailPanel />
        </CollapsibleSection>
      )}

      {/* Event timeline */}
      <CollapsibleSection
        id="timeline"
        title={t("sidebar.eventTimeline")}
        collapsed={timelineSection.collapsed}
        onToggle={() => toggleSection("timeline")}
        height={timelineSection.height}
        onHeightChange={(h) => setSectionHeight("timeline", h)}
        minHeight={150}
        maxHeight={600}
        flex
      >
        <EventTimeline />
      </CollapsibleSection>
    </aside>
  );
}

function AgentSearchBadge({
  filter,
  filterTags,
}: {
  filter: FilterTag;
  filterTags: { key: FilterTag; label: string }[];
}) {
  if (filter === "all") return null;
  const label = filterTags.find((tag) => tag.key === filter)?.label ?? filter;
  return (
    <span className="rounded bg-blue-100 px-1 text-[9px] text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
      {label}
    </span>
  );
}

function timeAgo(t: (key: string, opts?: { count?: number }) => string, ts: number): string {
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 5) {
    return t("common:time.justNow");
  }
  if (diff < 60) {
    return t("common:time.secondsAgo", { count: diff });
  }
  if (diff < 3600) {
    return t("common:time.minutesAgo", { count: Math.floor(diff / 60) });
  }
  return t("common:time.hoursAgo", { count: Math.floor(diff / 3600) });
}
