import { Activity, ArrowRight, Bot, Coffee, MessageSquareText, Sparkles, Users, Zap } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { AgentZone, VisualAgent } from "@/gateway/types";
import { useOfficeStore } from "@/store/office-store";

type ZoneCard = {
  key: AgentZone;
  title: string;
  eyebrow: string;
  description: string;
  icon: typeof Activity;
  accent: string;
};

const ZONE_CARDS: ZoneCard[] = [
  {
    key: "desk",
    title: "Mission Control",
    eyebrow: "Operations",
    description: "Core agents and the main command lane.",
    icon: Activity,
    accent: "from-amber-400/30 via-orange-300/15 to-transparent",
  },
  {
    key: "meeting",
    title: "Strategy Room",
    eyebrow: "Collaboration",
    description: "Live coordination and focused syncs.",
    icon: Users,
    accent: "from-fuchsia-400/30 via-violet-300/15 to-transparent",
  },
  {
    key: "hotDesk",
    title: "Automation Pods",
    eyebrow: "Build lane",
    description: "Sub-agents and burst execution work.",
    icon: Bot,
    accent: "from-sky-400/30 via-cyan-300/15 to-transparent",
  },
  {
    key: "lounge",
    title: "Owner Lounge",
    eyebrow: "Front of house",
    description: "Low-pressure space and standby presence.",
    icon: Coffee,
    accent: "from-emerald-400/30 via-lime-300/15 to-transparent",
  },
];

function mapAgentZone(agent: VisualAgent): AgentZone {
  if (agent.zone === "corridor") {
    return "lounge";
  }
  return agent.zone;
}

export function MobileOfficeOverview() {
  const navigate = useNavigate();
  const agents = useOfficeStore((s) => s.agents);
  const links = useOfficeStore((s) => s.links);
  const connectionStatus = useOfficeStore((s) => s.connectionStatus);
  const connectionError = useOfficeStore((s) => s.connectionError);
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);
  const lastSessionsSnapshot = useOfficeStore((s) => s.lastSessionsSnapshot);

  const agentList = Array.from(agents.values()).filter((agent) => !agent.isPlaceholder);
  const activeAgents = agentList.filter((agent) => agent.status !== "idle" && agent.status !== "offline");
  const busyAgents = activeAgents.slice(0, 4);
  const subAgentCount = agentList.filter((agent) => agent.isSubAgent).length;
  const selectedAgent = selectedAgentId ? agentList.find((agent) => agent.id === selectedAgentId) ?? null : null;
  const activeSessions = lastSessionsSnapshot?.sessions ?? [];
  const issueCount = agentList.filter((agent) => agent.status === "error" || !agent.confirmed).length + (connectionStatus === "error" || connectionStatus === "disconnected" ? 1 : 0);
  const liveMood = links.length > 0
    ? "Command room is coordinating across HQ."
    : activeAgents.length > 0
      ? "The office is moving, with a calm pulse."
      : "Quiet standby across HQ right now.";

  const zoneSummaries = useMemo(
    () => ZONE_CARDS.map((zone) => {
      const members = agentList.filter((agent) => mapAgentZone(agent) === zone.key);
      const live = members.filter((agent) => agent.status !== "idle" && agent.status !== "offline").length;
      return { ...zone, count: members.length, live };
    }),
    [agentList],
  );

  return (
    <div className="mobile-office-shell mx-auto flex h-full max-w-2xl flex-col gap-4 overflow-y-auto px-4 pb-24 pt-4">
      <section className="rounded-[28px] border border-white/12 bg-[linear-gradient(180deg,rgba(49,32,67,0.96),rgba(24,17,33,0.96))] p-5 shadow-[0_18px_60px_rgba(5,4,12,0.38)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-[0.22em] text-fuchsia-200/70">Chloe HQ compact mode</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">The same HQ, tuned for one hand</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">This is not a fallback app. It keeps the office pulse, command room shortcuts, and room-level context in a compact shell.</p>
          </div>
          <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
            {connectionStatus}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <MobileStat label="Agents" value={String(agentList.length)} icon={Bot} />
          <MobileStat label="Busy now" value={String(activeAgents.length)} icon={Zap} />
          <MobileStat label="Live links" value={String(links.length)} icon={Sparkles} />
          <MobileStat label="Sub-agents" value={String(subAgentCount)} icon={Activity} />
        </div>

        <div className="mt-4 rounded-3xl border border-white/10 bg-white/6 px-4 py-3">
          <div className="text-[11px] uppercase tracking-[0.2em] text-fuchsia-100/55">HQ mood</div>
          <div className="mt-1 text-sm font-medium text-white">{liveMood}</div>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-white/70">
            <span className="rounded-full border border-white/10 bg-white/8 px-2.5 py-1">{activeSessions.length} live sessions</span>
            <span className="rounded-full border border-white/10 bg-white/8 px-2.5 py-1">{issueCount} issues visible</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <QuickAction label="Open chat" icon={MessageSquareText} onClick={() => navigate("/chat")} />
          <QuickAction label="Mission console" icon={ArrowRight} onClick={() => navigate("/dashboard")} />
          <QuickAction label="Agent directory" icon={Bot} onClick={() => navigate("/agents")} />
          <QuickAction label="Channels" icon={Sparkles} onClick={() => navigate("/channels")} />
        </div>
      </section>

      <section className="rounded-[24px] border border-white/10 bg-white/6 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/45">Mission utility</div>
            <div className="mt-1 text-base font-semibold text-white">Compact HQ, but still actionable</div>
          </div>
          <div className={`rounded-full px-3 py-1 text-[11px] font-medium ${connectionStatus === "connected" ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-200" : "border border-amber-400/20 bg-amber-400/10 text-amber-200"}`}>
            {connectionStatus}
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {connectionError && <CompactSignal title="Connection note" body={connectionError} tone="warn" />}
          {selectedAgent && (
            <CompactSignal title={`Pinned: ${selectedAgent.name}`} body={selectedAgent.currentTool?.name ? `Running ${selectedAgent.currentTool.name}` : `Status: ${selectedAgent.status.replaceAll("_", " ")}`} />
          )}
          {!selectedAgent && activeSessions[0] && (
            <CompactSignal title={activeSessions[0].label || activeSessions[0].agentId} body={activeSessions[0].task || "Live task summary is still warming up."} />
          )}
          {!connectionError && !selectedAgent && !activeSessions[0] && (
            <CompactSignal title="HQ is clear" body="No blockers are shouting right now. Use the zone cards below to jump into the next room." />
          )}
        </div>
      </section>

      <section className="grid gap-3">
        {zoneSummaries.map((zone) => {
          const Icon = zone.icon;
          return (
            <button key={zone.key} type="button" onClick={() => navigate(zone.key === "desk" ? "/chat" : zone.key === "meeting" ? "/dashboard" : zone.key === "hotDesk" ? "/agents" : "/" )} className="relative overflow-hidden rounded-[24px] border border-white/10 bg-white/6 p-4 text-left shadow-[0_10px_30px_rgba(6,6,12,0.18)] transition hover:bg-white/10">
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${zone.accent}`} />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-white/45">{zone.eyebrow}</div>
                  <div className="mt-1 text-base font-semibold text-white">{zone.title}</div>
                  <p className="mt-1 text-sm leading-5 text-white/65">{zone.description}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/8 p-2 text-white/80">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="relative mt-4 flex gap-2 text-xs">
                <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-white/80">{zone.count} total</span>
                <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-white/80">{zone.live} active</span>
              </div>
              <div className="relative mt-3 text-[11px] uppercase tracking-[0.18em] text-white/50">Tap to jump into {zone.title}</div>
            </button>
          );
        })}
      </section>

      <section className="rounded-[24px] border border-white/10 bg-white/6 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/45">Focused presence</div>
            <div className="mt-1 text-base font-semibold text-white">Who is carrying the room right now</div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/agents")}
            className="rounded-full border border-white/12 bg-white/8 px-3 py-1.5 text-xs font-medium text-white/80"
          >
            View all
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {busyAgents.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-black/10 px-3 py-3 text-sm text-white/60">No active agents at the moment.</div>
          ) : (
            busyAgents.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/10 px-3 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-white">{agent.name}</div>
                  <div className="text-xs text-white/55">{agent.status.replaceAll("_", " ")}</div>
                </div>
                <div className="rounded-full border border-white/10 bg-white/8 px-2.5 py-1 text-[11px] text-white/75">{mapAgentZone(agent)}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function CompactSignal({ title, body, tone = "default" }: { title: string; body: string; tone?: "default" | "warn" }) {
  return (
    <div className={`rounded-2xl border px-3 py-3 ${tone === "warn" ? "border-amber-400/20 bg-amber-400/10 text-amber-100" : "border-white/10 bg-black/10 text-white/80"}`}>
      <div className="text-sm font-medium text-white">{title}</div>
      <div className="mt-1 text-sm leading-5 text-white/65">{body}</div>
    </div>
  );
}

function MobileStat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Activity }) {
  return (
    <div className="rounded-[22px] border border-white/10 bg-white/6 px-4 py-3">
      <div className="flex items-center gap-2 text-white/60">
        <Icon className="h-4 w-4" />
        <span className="text-[11px] uppercase tracking-[0.18em]">{label}</span>
      </div>
      <div className="mt-2 text-xl font-semibold text-white">{value}</div>
    </div>
  );
}

function QuickAction({ label, icon: Icon, onClick }: { label: string; icon: typeof Activity; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-between rounded-[22px] border border-white/10 bg-white/8 px-4 py-3 text-left text-sm font-medium text-white transition hover:bg-white/12"
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-fuchsia-200" />
        {label}
      </span>
      <ArrowRight className="h-4 w-4 text-white/55" />
    </button>
  );
}
