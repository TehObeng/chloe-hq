import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bot,
  Coffee,
  LayoutDashboard,
  MessageSquareText,
  Sparkles,
  Users,
  Users2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { AgentZone, VisualAgent } from "@/gateway/types";
import {
  SVG_WIDTH,
  SVG_HEIGHT,
  OFFICE,
  ZONES,
  ZONE_COLORS,
  ZONE_COLORS_DARK,
  STATUS_COLORS,
} from "@/lib/constants";
import { calculateMissionControlSlots, calculateHotDeskPodSlots } from "@/lib/position-allocator";
import { useOfficeStore } from "@/store/office-store";
import { detectMeetingGroups } from "@/store/meeting-manager";
import { AgentAvatar } from "./AgentAvatar";
import { ConnectionLine } from "./ConnectionLine";
import { DeskUnit } from "./DeskUnit";
import { MeetingTable, Sofa, Plant, CoffeeCup, Chair } from "./furniture";
import { ZoneLabel } from "./ZoneLabel";

type ZoneKey = keyof typeof ZONES;

const ZONE_META: Record<ZoneKey, {
  eyebrow: string;
  title: string;
  blurb: string;
  accent: string;
  icon: typeof Activity;
}> = {
  desk: {
    eyebrow: "Operations wing",
    title: "Mission Control",
    blurb: "Main agents sit in a proper control bay, with clear sightlines into the strategy room and the pod lane.",
    accent: "from-amber-300/35 via-orange-300/20 to-transparent",
    icon: Activity,
  },
  meeting: {
    eyebrow: "Glass boardroom",
    title: "Strategy Room",
    blurb: "Collaboration now reads like an actual meeting, separate enough to feel intentional but still connected to the office spine.",
    accent: "from-fuchsia-300/30 via-violet-300/20 to-transparent",
    icon: Users,
  },
  hotDesk: {
    eyebrow: "Build lane",
    title: "Automation Pods",
    blurb: "Sub-agents get dedicated pod clusters, so burst work scales without agents piling on top of each other.",
    accent: "from-cyan-300/30 via-sky-300/20 to-transparent",
    icon: Bot,
  },
  lounge: {
    eyebrow: "Front-of-house",
    title: "Owner Lounge",
    blurb: "A connected welcome zone at the south end of HQ, blending reception, quick catch-ups, and a calmer social layer.",
    accent: "from-emerald-300/30 via-lime-300/15 to-transparent",
    icon: Coffee,
  },
};

export function FloorPlan() {
  const navigate = useNavigate();
  const agents = useOfficeStore((s) => s.agents);
  const links = useOfficeStore((s) => s.links);
  const theme = useOfficeStore((s) => s.theme);
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);
  const connectionStatus = useOfficeStore((s) => s.connectionStatus);
  const connectionError = useOfficeStore((s) => s.connectionError);
  const lastSessionsSnapshot = useOfficeStore((s) => s.lastSessionsSnapshot);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const maxSubAgents = useOfficeStore((s) => s.maxSubAgents);
  const [hoveredZone, setHoveredZone] = useState<ZoneKey | null>(null);
  const [activeZone, setActiveZone] = useState<ZoneKey>("desk");

  const agentList = Array.from(agents.values());
  const selectedAgent = selectedAgentId ? agents.get(selectedAgentId) ?? null : null;
  const isDark = theme === "dark";
  const colors = isDark ? ZONE_COLORS_DARK : ZONE_COLORS;

  const deskAgents = useMemo(
    () => agentList.filter((a) => a.zone === "desk" && !a.isSubAgent && !a.movement && a.confirmed),
    [agentList],
  );
  const hotDeskAgents = useMemo(
    () => agentList.filter((a) => a.zone === "hotDesk" && !a.movement),
    [agentList],
  );
  const loungeAgents = useMemo(
    () => agentList.filter((a) => a.zone === "lounge" && !a.movement && !a.isPlaceholder),
    [agentList],
  );
  const meetingAgents = useMemo(
    () => agentList.filter((a) => a.zone === "meeting" && !a.movement && !a.isPlaceholder),
    [agentList],
  );
  const walkingAgents = useMemo(
    () => agentList.filter((a) => a.movement !== null && !a.isPlaceholder),
    [agentList],
  );
  const corridorAgents = useMemo(
    () => agentList.filter((a) => a.zone === "corridor" && !a.movement && !a.isPlaceholder),
    [agentList],
  );

  const deskSlots = useMemo(
    () => calculateMissionControlSlots(ZONES.desk, Math.max(deskAgents.length, 8)),
    [deskAgents.length],
  );

  const hotDeskSlots = useMemo(
    () => calculateHotDeskPodSlots(ZONES.hotDesk, Math.max(hotDeskAgents.length, maxSubAgents)),
    [hotDeskAgents.length, maxSubAgents],
  );

  const meetingGroups = useMemo(() => detectMeetingGroups(links, agents), [links, agents]);

  const meetingGroupTableData = useMemo(() => {
    const meetingZone = ZONES.meeting;
    const tableCenters = [
      { x: meetingZone.x + meetingZone.width * 0.38, y: meetingZone.y + meetingZone.height * 0.36 },
      { x: meetingZone.x + meetingZone.width * 0.64, y: meetingZone.y + meetingZone.height * 0.62 },
    ];

    return meetingGroups.map((group, index) => ({
      center: tableCenters[index % tableCenters.length],
      agentsInGroup: group.agentIds.map((id) => agents.get(id)).filter((a): a is VisualAgent => Boolean(a)),
    }));
  }, [meetingGroups, agents]);

  const defaultMeetingCenter = {
    x: ZONES.meeting.x + ZONES.meeting.width / 2,
    y: ZONES.meeting.y + ZONES.meeting.height / 2,
  };

  const activeZoneAgents = agentList.filter((agent) => mapAgentZoneToZoneKey(agent.zone) === activeZone && !agent.isPlaceholder);
  const activeCount = agentList.filter((agent) => agent.status !== "idle" && agent.status !== "offline").length;
  const issueCount = agentList.filter((agent) => agent.status === "error" || !agent.confirmed).length + (connectionStatus === "error" || connectionStatus === "disconnected" ? 1 : 0);
  const liveMood = meetingGroups.length > 0 ? "Cross-team sync in progress" : activeCount > 0 ? "Focused office hum" : "Quiet office standby";
  const totalAgents = agentList.filter((a) => !a.isPlaceholder).length;
  const activeSessions = lastSessionsSnapshot?.sessions ?? [];
  const zoneCounts = useMemo(
    () => (Object.keys(ZONES) as ZoneKey[]).reduce<Record<ZoneKey, number>>((acc, zoneKey) => {
      acc[zoneKey] = agentList.filter((agent) => mapAgentZoneToZoneKey(agent.zone) === zoneKey && !agent.isPlaceholder).length;
      return acc;
    }, { desk: 0, meeting: 0, hotDesk: 0, lounge: 0 }),
    [agentList],
  );
  const quickActions = buildQuickActions({
    activeZone,
    activeZoneAgents,
    totalAgents,
    activeCount,
    linkCount: links.length,
    meetingCount: meetingGroups.length,
    sessionCount: activeSessions.length,
    issueCount,
  });

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_top,#fffdf8_0%,#f6efe7_48%,#efe4d6_100%)] dark:bg-[radial-gradient(circle_at_top,#31213d_0%,#1a1321_48%,#0f0c14_100%)]">
      <div className="pointer-events-none absolute inset-0 opacity-80">
        <div className="ambient-orb absolute left-[8%] top-[10%] h-56 w-56 rounded-full bg-fuchsia-300/20 blur-3xl dark:bg-fuchsia-400/15" />
        <div className="ambient-orb ambient-orb-delayed absolute right-[6%] top-[22%] h-72 w-72 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-400/15" />
        <div className="ambient-orb ambient-orb-slow absolute bottom-[12%] left-[28%] h-80 w-80 rounded-full bg-amber-300/15 blur-3xl dark:bg-amber-300/10" />
      </div>

      <div className="pointer-events-none absolute inset-x-4 top-4 z-20 grid gap-4 md:inset-x-6 md:top-6 xl:grid-cols-[minmax(0,420px)_1fr]">
        <MissionControlHero
          activeZone={activeZone}
          zoneCounts={zoneCounts}
          liveMood={liveMood}
          activeCount={activeCount}
          totalAgents={totalAgents}
          linkCount={links.length}
          meetingCount={meetingGroups.length}
          connectionStatus={connectionStatus}
          issueCount={issueCount}
          onSelectZone={setActiveZone}
          onOpenChat={() => navigate("/chat")}
          onOpenConsole={() => navigate("/dashboard")}
          onOpenAgents={() => navigate("/agents")}
        />

        <div className="hidden xl:flex xl:items-start xl:justify-end">
          <GlassStat label="HQ mood" value={liveMood} icon={Sparkles} accent="text-fuchsia-500" />
        </div>
      </div>

      <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="relative z-10 h-full w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="building-shadow" x="-3%" y="-3%" width="106%" height="106%">
            <feDropShadow dx="0" dy="16" stdDeviation="14" floodOpacity={isDark ? 0.5 : 0.14} />
          </filter>
          <radialGradient id="room-highlight" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={isDark ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.75)"} />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <radialGradient id="ceiling-light" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor={isDark ? "rgba(255,245,220,0.18)" : "rgba(255,255,255,0.8)"} />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <filter id="zone-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="corridor-tiles" width="28" height="28" patternUnits="userSpaceOnUse">
            <rect width="28" height="28" fill={colors.corridor} />
            <rect x="0.5" y="0.5" width="27" height="27" fill="none" stroke={isDark ? "#243041" : "#d5dbe3"} strokeWidth="0.3" rx="1" />
          </pattern>
          <pattern id="lounge-carpet" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill={colors.lounge} />
            <circle cx="2" cy="2" r="0.5" fill={isDark ? "#4c355f" : "#ebe2f4"} opacity="0.45" />
            <circle cx="6" cy="6" r="0.5" fill={isDark ? "#4c355f" : "#ebe2f4"} opacity="0.45" />
          </pattern>
        </defs>

        <rect x={OFFICE.x} y={OFFICE.y} width={OFFICE.width} height={OFFICE.height} rx={OFFICE.cornerRadius} fill={colors.corridor} stroke={colors.wall} strokeWidth={OFFICE.wallThickness} filter="url(#building-shadow)" />
        <rect x={OFFICE.x + 14} y={OFFICE.y + 14} width={OFFICE.width - 28} height={OFFICE.height - 28} rx={OFFICE.cornerRadius - 8} fill="url(#ceiling-light)" opacity={0.95} />

        <CorridorSpine isDark={isDark} />
        <OfficeBackdrop isDark={isDark} />

        {Object.entries(ZONES).map(([key, zone]) => {
          const zoneKey = key as ZoneKey;
          const isActive = activeZone === zoneKey;
          const isHovered = hoveredZone === zoneKey;
          const fill = zoneKey === "lounge" ? "url(#lounge-carpet)" : colors[zoneKey];
          return (
            <g key={`zone-${key}`}>
              {(isActive || isHovered) && (
                <rect
                  x={zone.x + 8}
                  y={zone.y + 8}
                  width={zone.width - 16}
                  height={zone.height - 16}
                  rx={24}
                  fill={zoneKey === "desk" ? "rgba(251,191,36,0.14)" : isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.5)"}
                  filter="url(#zone-glow)"
                  className={isActive ? "zone-highlight-pulse" : ""}
                />
              )}
              <rect x={zone.x} y={zone.y} width={zone.width} height={zone.height} rx={26} fill={fill} />
              <rect x={zone.x + 12} y={zone.y + 12} width={zone.width - 24} height={zone.height - 24} rx={20} fill="url(#room-highlight)" opacity={isActive ? 0.8 : isHovered ? 0.55 : 0.26} />
            </g>
          );
        })}

        <ArchitecturalWalls isDark={isDark} />
        <DoorOpenings isDark={isDark} />
        <AnimatedAccents isDark={isDark} activeZone={activeZone} />

        {Object.entries(ZONES).map(([key, zone]) => {
          const zoneKey = key as ZoneKey;
          return (
            <g key={`zone-hit-${key}`}>
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.width}
                height={zone.height}
                rx={20}
                fill="transparent"
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHoveredZone(zoneKey)}
                onMouseLeave={() => setHoveredZone((current) => (current === zoneKey ? null : current))}
                onClick={() => {
                  setActiveZone(zoneKey);
                  selectAgent(null);
                }}
              />
              <ZoneLabel zone={zone} zoneKey={zoneKey} active={activeZone === zoneKey} hovered={hoveredZone === zoneKey} count={agentList.filter((agent) => mapAgentZoneToZoneKey(agent.zone) === zoneKey && !agent.isPlaceholder).length} />
            </g>
          );
        })}

        <MissionControlFurniture deskSlots={deskSlots} deskAgents={deskAgents} isDark={isDark} />

        {meetingGroupTableData.length === 0 ? (
          <>
            <MeetingTable x={defaultMeetingCenter.x} y={defaultMeetingCenter.y} radius={68} isDark={isDark} />
            <MeetingChairs seats={[]} meetingAgentCount={0} tableCenter={defaultMeetingCenter} isDark={isDark} />
          </>
        ) : (
          meetingGroupTableData.map((tableData, i) => {
            const radius = Math.min(58 + tableData.agentsInGroup.length * 8, 84);
            const seatPositions = tableData.agentsInGroup.map((a) => a.position);
            return (
              <g key={`meeting-table-group-${i}`}>
                <MeetingTable x={tableData.center.x} y={tableData.center.y} radius={radius} isDark={isDark} />
                <MeetingChairs seats={seatPositions} meetingAgentCount={tableData.agentsInGroup.length} tableCenter={tableData.center} isDark={isDark} />
              </g>
            );
          })
        )}

        <HotDeskZoneFurniture slots={hotDeskSlots} agents={hotDeskAgents} isDark={isDark} />
        <LoungeDecor isDark={isDark} />

        {loungeAgents.map((agent) => <AgentAvatar key={`lounge-${agent.id}`} agent={agent} />)}
        <EntranceDoor isDark={isDark} />

        {links.map((link) => {
          const source = agents.get(link.sourceId);
          const target = agents.get(link.targetId);
          if (!source || !target) return null;
          return <ConnectionLine key={`${link.sourceId}-${link.targetId}`} x1={source.position.x} y1={source.position.y} x2={target.position.x} y2={target.position.y} strength={link.strength} />;
        })}

        {meetingAgents.map((agent) => <AgentAvatar key={agent.id} agent={agent} />)}
        {corridorAgents.map((agent) => <AgentAvatar key={`corridor-${agent.id}`} agent={agent} />)}
        {walkingAgents.map((agent) => <AgentAvatar key={`walk-${agent.id}`} agent={agent} />)}
      </svg>

      <div className="pointer-events-none absolute bottom-4 left-4 z-30 hidden w-[340px] md:block xl:w-[380px]">
        <ContextPanel
          selectedAgent={selectedAgent}
          activeZone={activeZone}
          activeZoneAgents={activeZoneAgents}
          quickActions={quickActions}
          connectionStatus={connectionStatus}
          connectionError={connectionError}
          activeSessions={activeSessions}
          onSelectZone={setActiveZone}
          onOpenChat={() => navigate("/chat")}
          onOpenConsole={() => navigate("/dashboard")}
          onOpenAgents={() => navigate("/agents")}
        />
      </div>

      <div className="pointer-events-none absolute bottom-4 right-4 z-30 hidden w-[280px] lg:block xl:w-[300px]">
        <MissionControlDock activeCount={activeCount} links={links.length} meetings={meetingGroups.length} activeZone={activeZone} connectionStatus={connectionStatus} issueCount={issueCount} />
      </div>

      <div className="absolute inset-x-4 bottom-4 z-30 md:hidden">
        <CompactOverlay selectedAgent={selectedAgent} activeZone={activeZone} activeZoneAgents={activeZoneAgents} connectionStatus={connectionStatus} issueCount={issueCount} onOpenChat={() => navigate("/chat")} onOpenConsole={() => navigate("/dashboard")} />
      </div>
    </div>
  );
}

function mapAgentZoneToZoneKey(zone: AgentZone): ZoneKey {
  if (zone === "corridor") return "lounge";
  return zone;
}

function buildQuickActions({
  activeZone,
  activeZoneAgents,
  totalAgents,
  activeCount,
  linkCount,
  meetingCount,
  sessionCount,
  issueCount,
}: {
  activeZone: ZoneKey;
  activeZoneAgents: VisualAgent[];
  totalAgents: number;
  activeCount: number;
  linkCount: number;
  meetingCount: number;
  sessionCount: number;
  issueCount: number;
}) {
  return [
    { label: "Current room", value: ZONE_META[activeZone].title },
    { label: "People here", value: `${activeZoneAgents.length}` },
    { label: "Office load", value: `${activeCount}/${Math.max(totalAgents, 1)} active` },
    { label: "Linked flows", value: `${linkCount} live links` },
    { label: "Strategy clusters", value: `${meetingCount}` },
    { label: "Live sessions", value: `${sessionCount}` },
    { label: "Attention needed", value: `${issueCount}` },
  ];
}

function GlassStat({ label, value, icon: Icon, accent }: { label: string; value: string; icon: typeof Activity; accent: string }) {
  return (
    <div className="pointer-events-auto rounded-2xl border border-white/35 bg-white/60 px-3 py-2 shadow-[0_16px_40px_rgba(0,0,0,0.08)] backdrop-blur-xl dark:border-white/8 dark:bg-slate-950/45">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
        <Icon className={`h-3.5 w-3.5 ${accent}`} />
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{value}</div>
    </div>
  );
}

function MissionControlHero({
  activeZone,
  zoneCounts,
  liveMood,
  activeCount,
  totalAgents,
  linkCount,
  meetingCount,
  connectionStatus,
  issueCount,
  onSelectZone,
  onOpenChat,
  onOpenConsole,
  onOpenAgents,
}: {
  activeZone: ZoneKey;
  zoneCounts: Record<ZoneKey, number>;
  liveMood: string;
  activeCount: number;
  totalAgents: number;
  linkCount: number;
  meetingCount: number;
  connectionStatus: string;
  issueCount: number;
  onSelectZone: (zone: ZoneKey) => void;
  onOpenChat: () => void;
  onOpenConsole: () => void;
  onOpenAgents: () => void;
}) {
  const activeInfo = ZONE_META[activeZone];

  return (
      <div className="pointer-events-auto rounded-[30px] border border-white/45 bg-white/76 p-4 shadow-[0_28px_90px_rgba(15,23,42,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/60 md:p-5">
      <div className="rounded-[26px] bg-[linear-gradient(135deg,rgba(244,114,182,0.16),rgba(196,181,253,0.18),rgba(125,211,252,0.16))] p-4 dark:bg-[linear-gradient(135deg,rgba(76,29,149,0.35),rgba(91,33,182,0.24),rgba(14,116,144,0.22))] md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[26rem]">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-300/80">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" />
              Chloe HQ, Virtual Office
            </div>
            <h2 className="mt-3 text-[clamp(1.5rem,2.4vw,2.15rem)] font-semibold tracking-tight text-slate-950 dark:text-white">
              Cozy mission control, with an actual point of view.
            </h2>
            <p className="mt-3 max-w-[34rem] text-sm leading-6 text-slate-600 dark:text-slate-300">
              The office now behaves like a live command deck. Pick a room, see what it means, and jump into the next action without hunting through decorative layers.
            </p>
          </div>

          <div className="rounded-[22px] border border-white/45 bg-white/60 px-4 py-3 shadow-sm dark:border-white/10 dark:bg-white/8">
            <div className="text-[11px] uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">Live pulse</div>
            <div className="mt-2 text-base font-semibold text-slate-900 dark:text-white">{liveMood}</div>
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_14px_rgba(16,185,129,0.8)]" />
              {activeCount} active, {meetingCount} meeting clusters, {linkCount} live links
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-white/45 bg-white/70 px-3 py-1 text-slate-600 dark:border-white/10 dark:bg-white/8 dark:text-slate-300">Gateway {connectionStatus}</span>
              <span className="rounded-full border border-white/45 bg-white/70 px-3 py-1 text-slate-600 dark:border-white/10 dark:bg-white/8 dark:text-slate-300">{issueCount} blockers visible</span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <ActionButton label="Open Command Room" caption="Talk to Chloe directly" icon={MessageSquareText} onClick={onOpenChat} />
          <ActionButton label="Mission Console" caption="Channels, cron, settings" icon={LayoutDashboard} onClick={onOpenConsole} />
          <ActionButton label="Agent Directory" caption={`${totalAgents} teammates in HQ`} icon={Users2} onClick={onOpenAgents} />
        </div>

        <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_220px]">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {(Object.keys(ZONES) as ZoneKey[]).map((zoneKey) => {
              const zone = ZONE_META[zoneKey];
              const active = activeZone === zoneKey;
              return (
                <button
                  key={zoneKey}
                  type="button"
                  onClick={() => onSelectZone(zoneKey)}
                  className={`rounded-2xl border px-3 py-3 text-left transition ${active ? "border-white/70 bg-white/75 shadow-sm dark:border-white/20 dark:bg-white/12" : "border-white/40 bg-white/45 hover:bg-white/70 dark:border-white/8 dark:bg-white/6 dark:hover:bg-white/10"}`}
                >
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{zone.eyebrow}</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{zone.title}</div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{zoneCounts[zoneKey]} in room</span>
                    <ArrowRight className={`h-3.5 w-3.5 transition ${active ? "translate-x-0.5" : ""}`} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-white/45 bg-slate-950/88 p-4 text-white shadow-[0_20px_40px_rgba(15,23,42,0.24)] dark:border-white/10">
            <div className="text-[11px] uppercase tracking-[0.24em] text-white/55">Room focus</div>
            <div className="mt-2 text-lg font-semibold">{activeInfo.title}</div>
            <p className="mt-2 text-sm leading-6 text-white/70">{activeInfo.blurb}</p>
            <div className="mt-3 text-xs uppercase tracking-[0.2em] text-white/45">Tip: click any room on the map to focus it</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionButton({
  label,
  caption,
  icon: Icon,
  onClick,
}: {
  label: string;
  caption: string;
  icon: typeof Activity;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group rounded-[22px] border border-white/45 bg-white/58 px-4 py-3 text-left transition hover:-translate-y-0.5 hover:bg-white/80 dark:border-white/10 dark:bg-white/6 dark:hover:bg-white/10"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="rounded-2xl border border-white/45 bg-white/70 p-2.5 dark:border-white/10 dark:bg-white/10">
          <Icon className="h-4.5 w-4.5 text-slate-700 dark:text-slate-100" />
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 dark:text-slate-500" />
      </div>
      <div className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{label}</div>
      <div className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{caption}</div>
    </button>
  );
}

function ContextPanel({
  selectedAgent,
  activeZone,
  activeZoneAgents,
  quickActions,
  connectionStatus,
  connectionError,
  activeSessions,
  onSelectZone,
  onOpenChat,
  onOpenConsole,
  onOpenAgents,
}: {
  selectedAgent: VisualAgent | null;
  activeZone: ZoneKey;
  activeZoneAgents: VisualAgent[];
  quickActions: Array<{ label: string; value: string }>;
  connectionStatus: string;
  connectionError: string | null;
  activeSessions: Array<{ agentId: string; label: string; task: string; startedAt: number }>;
  onSelectZone: (zone: ZoneKey) => void;
  onOpenChat: () => void;
  onOpenConsole: () => void;
  onOpenAgents: () => void;
}) {
  const zoneInfo = ZONE_META[activeZone];
  const Icon = zoneInfo.icon;
  const leadAgent = selectedAgent ?? activeZoneAgents.find((agent) => !agent.isSubAgent) ?? activeZoneAgents[0] ?? null;
  const roomTaskSessions = activeSessions.filter((session) => activeZoneAgents.some((agent) => agent.id === session.agentId));
  const selectedAgentSession = selectedAgent ? activeSessions.find((session) => session.agentId === selectedAgent.id) ?? null : null;
  const attentionAgents = activeZoneAgents.filter((agent) => agent.status === "error" || !agent.confirmed).slice(0, 3);

  return (
      <div className="pointer-events-auto rounded-[28px] border border-white/40 bg-white/72 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.14)] backdrop-blur-2xl dark:border-white/8 dark:bg-slate-950/58">
      <div className={`rounded-[22px] bg-gradient-to-br ${zoneInfo.accent} p-4`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.26em] text-slate-500 dark:text-slate-300/80">{zoneInfo.eyebrow}</div>
            <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{zoneInfo.title}</div>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{selectedAgent ? `${selectedAgent.name} is pinned here, so you can inspect them without losing the room context.` : zoneInfo.blurb}</p>
          </div>
          <div className="rounded-2xl border border-white/40 bg-white/55 p-3 dark:border-white/10 dark:bg-white/5">
            <Icon className="h-5 w-5 text-slate-700 dark:text-slate-100" />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {(Object.keys(ZONES) as ZoneKey[]).map((zoneKey) => (
          <button
            key={zoneKey}
            type="button"
            onClick={() => onSelectZone(zoneKey)}
            className={`rounded-2xl border px-3 py-3 text-left transition ${activeZone === zoneKey ? "border-amber-300 bg-amber-50/80 shadow-sm dark:border-amber-400/40 dark:bg-amber-400/10" : "border-slate-200/80 bg-white/55 hover:border-slate-300 hover:bg-white/80 dark:border-white/8 dark:bg-white/5 dark:hover:bg-white/8"}`}
          >
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Zone</div>
            <div className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-100">{ZONE_META[zoneKey].title}</div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{ZONE_META[zoneKey].eyebrow}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-3xl border border-slate-200/70 bg-white/55 p-4 dark:border-white/8 dark:bg-white/5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">Focused presence</div>
            <div className="mt-1 text-base font-semibold text-slate-900 dark:text-white">{leadAgent ? leadAgent.name : "Room is on standby"}</div>
          </div>
          <div className="rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: `${STATUS_COLORS[leadAgent?.status ?? "idle"]}1f`, color: STATUS_COLORS[leadAgent?.status ?? "idle"] }}>
            {leadAgent ? leadAgent.status.replace("_", " ") : "idle"}
          </div>
        </div>
        <div className="mt-3 space-y-2">
          {quickActions.map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-100/70 px-3 py-2.5 text-sm dark:bg-white/5">
              <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
              <span className="font-medium text-slate-800 dark:text-slate-100">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-slate-200/70 bg-white/60 p-4 dark:border-white/8 dark:bg-white/5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">Room controls</div>
            <div className="mt-1 text-base font-semibold text-slate-900 dark:text-white">Useful next moves</div>
          </div>
          <div className={`rounded-full px-3 py-1 text-xs font-semibold ${connectionStatus === "connected" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" : "bg-amber-500/10 text-amber-600 dark:text-amber-300"}`}>
            {connectionStatus}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <ActionChip label={selectedAgent ? "Open agent chat" : "Open command room"} hint={selectedAgent ? "Talk with the pinned agent" : "Jump into Chloe"} onClick={onOpenChat} />
          <ActionChip label="Mission console" hint="See channels and runtime state" onClick={onOpenConsole} />
          <ActionChip label="Agent directory" hint={`${activeZoneAgents.length} in this room`} onClick={onOpenAgents} />
          <ActionChip label={`Focus ${ZONE_META[activeZone].title}`} hint={roomTaskSessions.length > 0 ? `${roomTaskSessions.length} live task sessions` : "No queued work visible"} onClick={() => onSelectZone(activeZone)} />
        </div>

        {(connectionError || attentionAgents.length > 0 || selectedAgentSession || roomTaskSessions.length > 0) && (
          <div className="mt-4 space-y-2">
            {connectionError && (
              <div className="rounded-2xl border border-amber-300/50 bg-amber-50/80 px-3 py-2 text-sm text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                Connection note: {connectionError}
              </div>
            )}
            {selectedAgentSession && (
              <SignalCard title="Pinned task" body={selectedAgentSession.task || "Task label not available yet."} meta={`Started ${formatTimeAgo(selectedAgentSession.startedAt)}`} />
            )}
            {!selectedAgentSession && roomTaskSessions.slice(0, 2).map((session) => (
              <SignalCard key={session.agentId} title={session.label || session.agentId} body={session.task || "Active session with no task summary yet."} meta={`Started ${formatTimeAgo(session.startedAt)}`} />
            ))}
            {attentionAgents.map((agent) => (
              <SignalCard key={agent.id} title={`${agent.name} needs attention`} body={agent.status === "error" ? "Agent reported an error state." : "Agent is still connecting into HQ."} meta={agent.status.replaceAll("_", " ")} tone="warn" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MissionControlDock({ activeCount, links, meetings, activeZone, connectionStatus, issueCount }: { activeCount: number; links: number; meetings: number; activeZone: ZoneKey; connectionStatus: string; issueCount: number }) {
  return (
    <div className="pointer-events-auto rounded-[26px] border border-white/35 bg-white/72 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.14)] backdrop-blur-2xl dark:border-white/8 dark:bg-slate-950/58">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">HQ systems</div>
          <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">Office spine is live</div>
        </div>
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_14px_rgba(16,185,129,0.8)]" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <DockCard label="Busy" value={`${activeCount}`} />
        <DockCard label="Links" value={`${links}`} />
        <DockCard label="Meetings" value={`${meetings}`} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <DockCard label="Gateway" value={connectionStatus} />
        <DockCard label="Issues" value={`${issueCount}`} />
      </div>
      <div className="mission-scan mt-4 overflow-hidden rounded-3xl border border-slate-200/70 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(71,85,105,0.82))] p-4 text-white dark:border-white/10">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-white/60">
          <span>Live focus</span>
          <span>{ZONE_META[activeZone].title}</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-2">
          {[42, 68, 54, 82, 58, 76, 63].map((height, index) => (
            <div key={index} className="mission-bar w-full rounded-t-2xl bg-gradient-to-t from-fuchsia-500 via-violet-400 to-sky-300" style={{ height: `${height}px`, animationDelay: `${index * 0.16}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function DockCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/65 px-3 py-3 dark:border-white/8 dark:bg-white/5">
      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

function CompactOverlay({ selectedAgent, activeZone, activeZoneAgents, connectionStatus, issueCount, onOpenChat, onOpenConsole }: { selectedAgent: VisualAgent | null; activeZone: ZoneKey; activeZoneAgents: VisualAgent[]; connectionStatus: string; issueCount: number; onOpenChat: () => void; onOpenConsole: () => void }) {
  return (
    <div className="pointer-events-auto rounded-[24px] border border-white/35 bg-white/78 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.14)] backdrop-blur-xl dark:border-white/8 dark:bg-slate-950/65">
      <div className="text-[11px] uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">{selectedAgent ? "Agent focus" : "Room focus"}</div>
      <div className="mt-1 text-base font-semibold text-slate-900 dark:text-white">{selectedAgent?.name ?? ZONE_META[activeZone].title}</div>
      <div className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{selectedAgent ? `Status: ${selectedAgent.status.replace("_", " ")}` : `${activeZoneAgents.length} people in this room right now. ${ZONE_META[activeZone].blurb}`}</div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full border border-slate-200/80 bg-white/70 px-3 py-1 text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-slate-300">{connectionStatus}</span>
        <span className="rounded-full border border-slate-200/80 bg-white/70 px-3 py-1 text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-slate-300">{issueCount} issues</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <ActionChip label="Chat" hint="Open command room" onClick={onOpenChat} compact />
        <ActionChip label="Console" hint="Inspect systems" onClick={onOpenConsole} compact />
      </div>
    </div>
  );
}

function ActionChip({ label, hint, onClick, compact = false }: { label: string; hint: string; onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 text-left transition hover:border-slate-300 hover:bg-white dark:border-white/8 dark:bg-white/5 dark:hover:bg-white/8 ${compact ? "px-3 py-2" : "px-3 py-2.5"}`}
    >
      <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</div>
      <div className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">{hint}</div>
    </button>
  );
}

function SignalCard({ title, body, meta, tone = "default" }: { title: string; body: string; meta: string; tone?: "default" | "warn" }) {
  return (
    <div className={`rounded-2xl border px-3 py-2.5 ${tone === "warn" ? "border-amber-300/50 bg-amber-50/75 dark:border-amber-400/20 dark:bg-amber-400/10" : "border-slate-200/70 bg-slate-50/70 dark:border-white/8 dark:bg-white/5"}`}>
      <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{title}</div>
      <div className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">{body}</div>
      <div className="mt-2 text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{meta}</div>
    </div>
  );
}

function formatTimeAgo(timestamp: number) {
  const diffMinutes = Math.max(0, Math.round((Date.now() - timestamp) / 60_000));
  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const hours = Math.round(diffMinutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

function CorridorSpine({ isDark }: { isDark: boolean }) {
  const verticalX = OFFICE.x + OFFICE.width / 2 - OFFICE.corridorWidth / 2;
  const southY = OFFICE.y + OFFICE.height - 212;
  const westConnectorY = ZONES.hotDesk.y + ZONES.hotDesk.height / 2 - OFFICE.corridorWidth / 2;
  const eastConnectorY = ZONES.meeting.y + ZONES.meeting.height / 2 - OFFICE.corridorWidth / 2;

  return (
    <g>
      <rect x={verticalX} y={OFFICE.y + 26} width={OFFICE.corridorWidth} height={OFFICE.height - 52} rx={30} fill="url(#corridor-tiles)" />
      <rect x={ZONES.desk.x + ZONES.desk.width + 18} y={ZONES.desk.y + ZONES.desk.height / 2 - OFFICE.corridorWidth / 2} width={verticalX - (ZONES.desk.x + ZONES.desk.width + 18)} height={OFFICE.corridorWidth} rx={28} fill="url(#corridor-tiles)" />
      <rect x={verticalX + OFFICE.corridorWidth} y={eastConnectorY} width={ZONES.meeting.x - (verticalX + OFFICE.corridorWidth) - 18} height={OFFICE.corridorWidth} rx={28} fill="url(#corridor-tiles)" />
      <rect x={ZONES.hotDesk.x + ZONES.hotDesk.width / 2 - 120} y={westConnectorY} width={240} height={OFFICE.corridorWidth} rx={28} fill="url(#corridor-tiles)" />
      <rect x={ZONES.lounge.x + 160} y={southY} width={ZONES.lounge.width - 320} height={OFFICE.corridorWidth} rx={28} fill="url(#corridor-tiles)" />

      <line x1={OFFICE.x + OFFICE.width / 2} y1={OFFICE.y + 36} x2={OFFICE.x + OFFICE.width / 2} y2={OFFICE.y + OFFICE.height - 36} stroke={isDark ? "#334155" : "#c8d0dc"} strokeWidth={0.6} strokeDasharray="10 8" opacity={0.6} />
      <line x1={ZONES.desk.x + ZONES.desk.width + 32} y1={ZONES.desk.y + ZONES.desk.height / 2} x2={OFFICE.x + OFFICE.width / 2 - 18} y2={ZONES.desk.y + ZONES.desk.height / 2} stroke={isDark ? "#334155" : "#c8d0dc"} strokeWidth={0.6} strokeDasharray="10 8" opacity={0.6} />
      <line x1={OFFICE.x + OFFICE.width / 2 + 18} y1={ZONES.meeting.y + ZONES.meeting.height / 2} x2={ZONES.meeting.x - 30} y2={ZONES.meeting.y + ZONES.meeting.height / 2} stroke={isDark ? "#334155" : "#c8d0dc"} strokeWidth={0.6} strokeDasharray="10 8" opacity={0.6} />
    </g>
  );
}

function OfficeBackdrop({ isDark }: { isDark: boolean }) {
  const stroke = isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.05)";
  return (
    <g opacity={0.7}>
      <rect x={ZONES.desk.x + 28} y={ZONES.desk.y + 24} width={ZONES.desk.width - 56} height={32} rx={16} fill={stroke} />
      <rect x={ZONES.hotDesk.x + 28} y={ZONES.hotDesk.y + 22} width={ZONES.hotDesk.width - 56} height={22} rx={11} fill={stroke} />
      <rect x={ZONES.lounge.x + 34} y={ZONES.lounge.y + 30} width={ZONES.lounge.width - 68} height={22} rx={11} fill={stroke} />
    </g>
  );
}

function ArchitecturalWalls({ isDark }: { isDark: boolean }) {
  const wallColor = isDark ? "#475569" : "#8b9bb0";
  const fillColor = isDark ? "#334155" : "#c8d0dc";
  return (
    <g>
      <rect x={ZONES.desk.x + ZONES.desk.width + 10} y={ZONES.desk.y + 18} width={6} height={ZONES.desk.height - 36} rx={3} fill={fillColor} stroke={wallColor} strokeWidth={0.6} />
      <rect x={ZONES.meeting.x - 16} y={ZONES.meeting.y + 18} width={6} height={ZONES.meeting.height - 36} rx={3} fill={fillColor} stroke={wallColor} strokeWidth={0.6} />
      <rect x={ZONES.hotDesk.x + 44} y={ZONES.hotDesk.y - 18} width={ZONES.hotDesk.width - 88} height={6} rx={3} fill={fillColor} stroke={wallColor} strokeWidth={0.6} />
      <rect x={ZONES.lounge.x + 164} y={ZONES.lounge.y - 18} width={ZONES.lounge.width - 328} height={6} rx={3} fill={fillColor} stroke={wallColor} strokeWidth={0.6} />
    </g>
  );
}

function DoorOpenings({ isDark }: { isDark: boolean }) {
  const doorColor = isDark ? ZONE_COLORS_DARK.corridor : ZONE_COLORS.corridor;
  const arcColor = isDark ? "#64748b" : "#94a3b8";
  const doors = [
    { x: ZONES.desk.x + ZONES.desk.width + 8, y: ZONES.desk.y + ZONES.desk.height / 2 - 26, w: 18, h: 52, horizontal: false },
    { x: ZONES.meeting.x - 26, y: ZONES.meeting.y + ZONES.meeting.height / 2 - 26, w: 18, h: 52, horizontal: false },
    { x: ZONES.hotDesk.x + ZONES.hotDesk.width / 2 - 34, y: ZONES.hotDesk.y - 22, w: 68, h: 18, horizontal: true },
    { x: ZONES.lounge.x + ZONES.lounge.width / 2 - 42, y: ZONES.lounge.y - 22, w: 84, h: 18, horizontal: true },
  ];

  return (
    <g>
      {doors.map((door, i) => (
        <g key={`door-${i}`}>
          <rect x={door.x} y={door.y} width={door.w} height={door.h} fill={doorColor} rx={4} />
          {door.horizontal ? (
            <path d={`M ${door.x} ${door.y + door.h} A ${door.w / 2} ${door.w / 2} 0 0 1 ${door.x + door.w} ${door.y + door.h}`} fill="none" stroke={arcColor} strokeWidth={0.8} strokeDasharray="3 2" opacity={0.5} />
          ) : (
            <path d={`M ${door.x + door.w} ${door.y} A ${door.h / 2} ${door.h / 2} 0 0 1 ${door.x + door.w} ${door.y + door.h}`} fill="none" stroke={arcColor} strokeWidth={0.8} strokeDasharray="3 2" opacity={0.5} />
          )}
        </g>
      ))}
    </g>
  );
}

function MissionControlFurniture({ deskSlots, deskAgents, isDark }: { deskSlots: Array<{ unitX: number; unitY: number }>; deskAgents: VisualAgent[]; isDark: boolean }) {
  const agentBySlot = useMemo(() => {
    const map = new Map<number, VisualAgent>();
    for (const agent of deskAgents) {
      let hash = 0;
      for (let i = 0; i < agent.id.length; i++) hash = ((hash << 5) - hash + agent.id.charCodeAt(i)) | 0;
      const idx = Math.abs(hash) % deskSlots.length;
      let slot = idx;
      while (map.has(slot)) slot = (slot + 1) % deskSlots.length;
      map.set(slot, agent);
    }
    return map;
  }, [deskAgents, deskSlots.length]);

  return (
    <g>
      <rect x={ZONES.desk.x + 22} y={ZONES.desk.y + 20} width={ZONES.desk.width - 44} height={36} rx={18} fill={isDark ? "rgba(15,23,42,0.24)" : "rgba(255,255,255,0.55)"} />
      <foreignObject x={ZONES.desk.x + 34} y={ZONES.desk.y + 25} width={ZONES.desk.width - 68} height={28}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "11px", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: isDark ? "#e2e8f0" : "#475569" }}>
          <span>Ops desks</span>
          <span>CEO bridge</span>
        </div>
      </foreignObject>
      {deskSlots.map((slot, i) => <DeskUnit key={`desk-${i}`} x={slot.unitX} y={slot.unitY} agent={agentBySlot.get(i) ?? null} compact />)}</g>
  );
}

function HotDeskZoneFurniture({ slots, agents, isDark }: { slots: Array<{ unitX: number; unitY: number }>; agents: VisualAgent[]; isDark: boolean }) {
  return (
    <g>
      <rect x={ZONES.hotDesk.x + 28} y={ZONES.hotDesk.y + 24} width={ZONES.hotDesk.width - 56} height={26} rx={13} fill={isDark ? "rgba(15,23,42,0.24)" : "rgba(255,255,255,0.55)"} />
      <foreignObject x={ZONES.hotDesk.x + 36} y={ZONES.hotDesk.y + 27} width={ZONES.hotDesk.width - 72} height={20}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: isDark ? "#cbd5e1" : "#475569" }}>
          <span>Pod lane A</span>
          <span>Pod lane B</span>
        </div>
      </foreignObject>
      {slots.map((slot, i) => <DeskUnit key={`hotdesk-${i}`} x={slot.unitX} y={slot.unitY} agent={agents[i] ?? null} compact />)}
    </g>
  );
}

function MeetingChairs({ seats, meetingAgentCount, tableCenter, isDark }: { seats: Array<{ x: number; y: number }>; meetingAgentCount: number; tableCenter: { x: number; y: number }; isDark: boolean }) {
  if (meetingAgentCount > 0) {
    return <g>{seats.map((s, i) => <Chair key={`mc-${i}`} x={s.x} y={s.y} isDark={isDark} />)}</g>;
  }

  const emptyCount = 6;
  const emptyRadius = 106;
  return (
    <g>
      {Array.from({ length: emptyCount }, (_, i) => {
        const angle = (2 * Math.PI * i) / emptyCount - Math.PI / 2;
        return <Chair key={`mc-empty-${i}`} x={Math.round(tableCenter.x + Math.cos(angle) * emptyRadius)} y={Math.round(tableCenter.y + Math.sin(angle) * emptyRadius)} isDark={isDark} />;
      })}
    </g>
  );
}

function LoungeDecor({ isDark }: { isDark: boolean }) {
  const lz = ZONES.lounge;
  const cx = lz.x + lz.width / 2;
  const wallColor = isDark ? "#334155" : "#5a6878";
  const deskColor = isDark ? "#475569" : "#8494a7";
  const deskTop = isDark ? "#64748b" : "#a5b4c8";
  const logoTextColor = isDark ? "#94a3b8" : "#ffffff";
  const logoBg = isDark ? "#1e293b" : "#3b4f6b";

  return (
    <g>
      <Sofa x={lz.x + 146} y={lz.y + 54} rotation={0} isDark={isDark} />
      <Sofa x={lz.x + 314} y={lz.y + 54} rotation={0} isDark={isDark} />
      <Sofa x={lz.x + 488} y={lz.y + 54} rotation={0} isDark={isDark} />
      <Sofa x={lz.x + 230} y={lz.y + 132} rotation={180} isDark={isDark} />
      <Sofa x={lz.x + 402} y={lz.y + 132} rotation={180} isDark={isDark} />
      <CoffeeCup x={lz.x + 230} y={lz.y + 94} />
      <CoffeeCup x={lz.x + 402} y={lz.y + 94} />
      <rect x={cx - 116} y={lz.y + 18} width={232} height={34} rx={8} fill={logoBg} />
      <rect x={cx - 116} y={lz.y + 18} width={232} height={3} rx={1.5} fill={isDark ? "#64748b" : "#7a9bc0"} />
      <text x={cx} y={lz.y + 40} textAnchor="middle" fill={logoTextColor} fontSize={14} fontWeight={700} fontFamily="system-ui, sans-serif" letterSpacing="0.12em">CHLOE HQ</text>
      <rect x={lz.x + lz.width - 164} y={lz.y + 34} width={128} height={28} rx={14} fill={deskColor} stroke={wallColor} strokeWidth={1} />
      <rect x={lz.x + lz.width - 160} y={lz.y + 37} width={120} height={22} rx={11} fill={deskTop} opacity={0.5} />
      <Plant x={lz.x + 48} y={lz.y + 42} />
      <Plant x={lz.x + lz.width - 48} y={lz.y + 42} />
      <Plant x={lz.x + 94} y={lz.y + lz.height - 34} />
      <Plant x={lz.x + lz.width - 94} y={lz.y + lz.height - 34} />
    </g>
  );
}

function EntranceDoor({ isDark }: { isDark: boolean }) {
  const doorCX = OFFICE.x + OFFICE.width / 2;
  const doorY = OFFICE.y + OFFICE.height;
  const doorW = 82;
  const half = doorW / 2;
  const bgColor = isDark ? ZONE_COLORS_DARK.lounge : ZONE_COLORS.lounge;
  const arcColor = isDark ? "#64748b" : "#8b9bb0";
  const matColor = isDark ? "#374151" : "#b0a090";
  const textColor = isDark ? "#64748b" : "#94a3b8";

  return (
    <g>
      <rect x={doorCX - half - 2} y={doorY - OFFICE.wallThickness - 1} width={doorW + 4} height={OFFICE.wallThickness + 4} fill={bgColor} />
      <rect x={doorCX - half - 3} y={doorY - 10} width={3} height={12} rx={1} fill={arcColor} />
      <rect x={doorCX + half} y={doorY - 10} width={3} height={12} rx={1} fill={arcColor} />
      <path d={`M ${doorCX - half} ${doorY} A ${half} ${half} 0 0 0 ${doorCX} ${doorY - half}`} fill="none" stroke={arcColor} strokeWidth={0.8} strokeDasharray="4 3" opacity={0.5} />
      <path d={`M ${doorCX + half} ${doorY} A ${half} ${half} 0 0 1 ${doorCX} ${doorY - half}`} fill="none" stroke={arcColor} strokeWidth={0.8} strokeDasharray="4 3" opacity={0.5} />
      <rect x={doorCX - 36} y={doorY - 18} width={72} height={12} rx={3} fill={matColor} opacity={0.5} />
      <text x={doorCX} y={doorY + 14} textAnchor="middle" fill={textColor} fontSize={9} fontWeight={600} fontFamily="system-ui, sans-serif" letterSpacing="0.15em">MAIN ENTRY</text>
    </g>
  );
}

function AnimatedAccents({ isDark, activeZone }: { isDark: boolean; activeZone: ZoneKey }) {
  const meeting = ZONES.meeting;
  const desk = ZONES.desk;
  const lounge = ZONES.lounge;
  const hotDesk = ZONES.hotDesk;
  const accentOpacity = (zone: ZoneKey) => activeZone === zone ? 1 : 0.55;

  return (
    <g opacity={0.9}>
      <g style={{ opacity: accentOpacity("desk") }}>
        <circle cx={desk.x + desk.width - 56} cy={desk.y + 54} r={6} fill={isDark ? "#f59e0b" : "#fbbf24"} className="status-beacon" />
        <circle cx={desk.x + desk.width - 56} cy={desk.y + 54} r={18} fill="none" stroke={isDark ? "#fbbf24" : "#f59e0b"} strokeWidth={1.2} className="beacon-ring" />
      </g>
      <g style={{ opacity: accentOpacity("meeting") }}>
        <path d={`M ${meeting.x + 40} ${meeting.y + 72} C ${meeting.x + 118} ${meeting.y + 26}, ${meeting.x + 176} ${meeting.y + 120}, ${meeting.x + 244} ${meeting.y + 70}`} fill="none" stroke={isDark ? "#d8b4fe" : "#c084fc"} strokeWidth={2} strokeDasharray="8 10" className="flow-dash" />
      </g>
      <g style={{ opacity: accentOpacity("hotDesk") }}>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={hotDesk.x + 54 + i * 24} y={hotDesk.y + 50} width={12} height={12} rx={4} fill={isDark ? "#38bdf8" : "#0ea5e9"} className="pod-blink" style={{ animationDelay: `${i * 0.32}s` }} />
        ))}
      </g>
      <g style={{ opacity: accentOpacity("lounge") }}>
        <circle cx={lounge.x + lounge.width - 84} cy={lounge.y + 64} r={5} fill={isDark ? "#86efac" : "#22c55e"} className="gentle-float" />
        <circle cx={lounge.x + lounge.width - 56} cy={lounge.y + 52} r={3.5} fill={isDark ? "#fde68a" : "#f59e0b"} className="gentle-float" style={{ animationDelay: "0.6s" }} />
      </g>
    </g>
  );
}
