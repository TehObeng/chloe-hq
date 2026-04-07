import { Bot } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AgentDetailHeader } from "@/components/console/agents/AgentDetailHeader";
import { AgentDetailTabs } from "@/components/console/agents/AgentDetailTabs";
import { AgentListPanel } from "@/components/console/agents/AgentListPanel";
import { CreateAgentDialog } from "@/components/console/agents/CreateAgentDialog";
import { DeleteAgentDialog } from "@/components/console/agents/DeleteAgentDialog";
import { PageScaffold } from "@/components/console/shared/PageScaffold";
import { useAgentsStore } from "@/store/console-stores/agents-store";

export function AgentsPage() {
  const { t } = useTranslation("console");
  const { selectedAgentId, agents, fetchAgents } = useAgentsStore();
  const selectedAgent = agents.find((a) => a.id === selectedAgentId) ?? null;

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  return (
    <PageScaffold
      eyebrow="Agent registry"
      title={t("agents.title")}
      description={t("agents.description")}
      stats={[
        { label: "Configured agents", value: String(agents.length) },
        { label: "Focused view", value: selectedAgent ? (selectedAgent.identity?.name ?? selectedAgent.name ?? selectedAgent.id) : "None" },
      ]}
    >
      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <AgentListPanel />

        <div className="min-w-0 flex-1">
          {selectedAgent ? (
            <div className="space-y-4">
              <AgentDetailHeader agent={selectedAgent} />
              <AgentDetailTabs agent={selectedAgent} />
            </div>
          ) : (
            <div className="flex h-[32rem] flex-col items-center justify-center rounded-[30px] border border-white/45 bg-white/70 px-6 text-center shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/6">
              <Bot className="mb-3 h-12 w-12 text-gray-300 dark:text-gray-600" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                {t("agents.selectAgent")}
              </p>
              <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                {t("agents.selectAgentDesc")}
              </p>
            </div>
          )}
        </div>
      </div>

      <CreateAgentDialog />
      <DeleteAgentDialog />
    </PageScaffold>
  );
}
