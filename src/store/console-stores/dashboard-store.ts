import { create } from "zustand";
import { waitForAdapter } from "@/gateway/adapter-provider";
import type {
  ChannelInfo,
  CronTask,
  SessionInfo,
  SkillInfo,
  StatusSummary,
  UsageInfo,
} from "@/gateway/adapter-types";
import type { AgentSummary, AgentsListResponse } from "@/gateway/types";

interface DashboardState {
  channelsSummary: ChannelInfo[];
  skillsSummary: SkillInfo[];
  usage: UsageInfo | null;
  uptime: number;
  sessions: SessionInfo[];
  cronTasks: CronTask[];
  agents: AgentSummary[];
  statusSummary: StatusSummary | null;
  isLoading: boolean;
  error: string | null;
  lastUpdatedAt: number | null;
  refresh: () => Promise<void>;
}

function getSettledValue<T>(result: PromiseSettledResult<T>, fallback: T): T {
  return result.status === "fulfilled" ? result.value : fallback;
}

function getSettledError(result: PromiseSettledResult<unknown>): string | null {
  if (result.status !== "rejected") return null;
  return result.reason instanceof Error ? result.reason.message : String(result.reason ?? "Unknown error");
}

export const useDashboardStore = create<DashboardState>((set) => ({
  channelsSummary: [],
  skillsSummary: [],
  usage: null,
  uptime: 0,
  sessions: [],
  cronTasks: [],
  agents: [],
  statusSummary: null,
  isLoading: false,
  error: null,
  lastUpdatedAt: null,
  refresh: async () => {
    set({ isLoading: true, error: null });

    try {
      const adapter = await waitForAdapter();
      const [channelsResult, skillsResult, usageResult, sessionsResult, cronResult, agentsResult, statusResult] =
        await Promise.allSettled([
          adapter.channelsStatus(),
          adapter.skillsStatus(),
          adapter.usageStatus(),
          adapter.sessionsList(),
          adapter.cronList(),
          adapter.agentsList(),
          adapter.statusSummary(),
        ]);

      const channelsSummary = getSettledValue(channelsResult, [] as ChannelInfo[]);
      const skillsSummary = getSettledValue(skillsResult, [] as SkillInfo[]);
      const usage = getSettledValue(usageResult, null as UsageInfo | null);
      const sessions = getSettledValue(sessionsResult, [] as SessionInfo[]);
      const cronTasks = getSettledValue(cronResult, [] as CronTask[]);
      const agentsResponse = getSettledValue(agentsResult, null as AgentsListResponse | null);
      const agents = agentsResponse?.agents ?? ([] as AgentSummary[]);
      const statusSummary = getSettledValue(statusResult, null as StatusSummary | null);

      const errors = [
        getSettledError(channelsResult),
        getSettledError(skillsResult),
        getSettledError(usageResult),
        getSettledError(sessionsResult),
        getSettledError(cronResult),
        getSettledError(agentsResult),
        getSettledError(statusResult),
      ].filter((value): value is string => Boolean(value));

      const hasMeaningfulData =
        channelsSummary.length > 0 ||
        skillsSummary.length > 0 ||
        sessions.length > 0 ||
        cronTasks.length > 0 ||
        agents.length > 0 ||
        Boolean(usage) ||
        Boolean(statusSummary);

      set({
        channelsSummary,
        skillsSummary,
        usage,
        uptime: statusSummary?.uptime ?? 0,
        sessions,
        cronTasks,
        agents,
        statusSummary,
        isLoading: false,
        error: hasMeaningfulData ? null : (errors[0] ?? null),
        lastUpdatedAt: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load dashboard data",
      });
    }
  },
}));
