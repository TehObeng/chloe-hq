import { useTranslation } from "react-i18next";
import type { AgentSummary } from "@/gateway/types";
import { useAgentsStore } from "@/store/console-stores/agents-store";

interface AgentDetailHeaderProps {
  agent: AgentSummary;
}

export function AgentDetailHeader({ agent }: AgentDetailHeaderProps) {
  const { t } = useTranslation("console");
  const defaultAgentId = useAgentsStore((s) => s.defaultAgentId);
  const displayName = agent.identity?.name ?? agent.name ?? agent.id;
  const emoji = agent.identity?.emoji;
  const avatarUrl = agent.identity?.avatarUrl;
  const isDefault = agent.id === defaultAgentId;

  return (
    <div className="flex items-start gap-4 rounded-[30px] border border-white/45 bg-white/72 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/6">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-gray-100 text-2xl dark:bg-gray-800">
        {avatarUrl ? (
          <img src={avatarUrl} alt={displayName} className="h-16 w-16 rounded-[22px] object-cover" />
        ) : (
          <span>{emoji ?? displayName.charAt(0).toLowerCase()}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
          Agent detail
        </div>
        <div className="mt-2 flex items-center gap-2">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{displayName}</h2>
        </div>
        <p className="mt-1.5 text-sm leading-6 text-gray-500 dark:text-gray-400">
          {t("agents.detailDescription", { id: agent.id })}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-sm font-mono text-gray-500 dark:text-gray-400">{agent.id}</span>
        {isDefault && (
          <span className="rounded-md bg-gray-200 px-2 py-0.5 text-xs font-semibold uppercase text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {t("agents.defaultBadge")}
          </span>
        )}
      </div>
    </div>
  );
}
