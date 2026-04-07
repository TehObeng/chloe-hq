import { useState, memo, useRef, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { VisualAgent, AgentVisualStatus } from "@/gateway/types";
import { generateSvgAvatar, type SvgAvatarData } from "@/lib/avatar-generator";
import { STATUS_COLORS, AVATAR } from "@/lib/constants";
import { useOfficeStore } from "@/store/office-store";

const WALK_BOB_AMPLITUDE = 2;
const WALK_BOB_FREQ = 8;

interface AgentAvatarProps {
  agent: VisualAgent;
}

export const AgentAvatar = memo(function AgentAvatar({ agent }: AgentAvatarProps) {
  const { t } = useTranslation("common");
  const selectedAgentId = useOfficeStore((s) => s.selectedAgentId);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const tickMovement = useOfficeStore((s) => s.tickMovement);
  const theme = useOfficeStore((s) => s.theme);
  const [hovered, setHovered] = useState(false);
  const gRef = useRef<SVGGElement>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const isSelected = selectedAgentId === agent.id;
  const r = isSelected ? AVATAR.selectedRadius : AVATAR.radius;
  const isPlaceholder = agent.isPlaceholder;
  const isUnconfirmed = !agent.confirmed;
  const isWalking = agent.movement !== null;
  const color = isPlaceholder || isUnconfirmed ? "#6b7280" : STATUS_COLORS[agent.status];
  const isDark = theme === "dark";
  const avatarData = generateSvgAvatar(agent.id);
  const clipId = `avatar-clip-${agent.id}`;
  const groupOpacity = isPlaceholder ? 0.3 : isUnconfirmed ? 0.5 : 1;
  const idleSeed = useMemo(() => Math.abs(Array.from(agent.id).reduce((acc, char) => acc + char.charCodeAt(0), 0)), [agent.id]);
  const bobDuration = `${3.2 + (idleSeed % 6) * 0.35}s`;
  const swayDuration = `${4.6 + (idleSeed % 5) * 0.45}s`;
  const blinkDuration = `${4.8 + (idleSeed % 4) * 0.7}s`;
  const emote = getAgentEmote(agent.status, agent.toolCallCount);

  const displayName = agent.name.length > AVATAR.nameLabelMaxChars ? `${agent.name.slice(0, AVATAR.nameLabelMaxChars)}…` : agent.name;

  const agentIdRef = useRef(agent.id);
  agentIdRef.current = agent.id;

  const animate = useCallback((time: number) => {
    if (!gRef.current) return;
    const delta = lastTimeRef.current ? (time - lastTimeRef.current) / 1000 : 0.016;
    lastTimeRef.current = time;

    tickMovement(agentIdRef.current, delta);

    const state = useOfficeStore.getState();
    const a = state.agents.get(agentIdRef.current);
    if (!a) return;

    let bobY = 0;
    let walkScale = 1;
    if (a.movement) {
      const p = a.movement.progress;
      const elapsed = (Date.now() - a.movement.startTime) / 1000;
      bobY = Math.sin(elapsed * WALK_BOB_FREQ * Math.PI * 2) * WALK_BOB_AMPLITUDE;
      if (p < 0.1) walkScale = 0.9 + p;
      else if (p > 0.9) {
        const t = (p - 0.9) / 0.1;
        walkScale = 1 - 0.05 * Math.sin(t * Math.PI);
      }
    }

    gRef.current.setAttribute("transform", `translate(${a.position.x}, ${a.position.y + bobY}) scale(${walkScale})`);

    if (a.movement) rafRef.current = requestAnimationFrame(animate);
  }, [tickMovement]);

  useEffect(() => {
    if (isWalking) {
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isWalking, animate]);

  const idleClassName = isWalking ? "" : isSelected ? "agent-selected-bob" : "agent-idle-bob";
  const innerClassName = isWalking ? "" : hovered ? "agent-hover-pop" : "agent-soft-sway";

  return (
    <g
      ref={gRef}
      transform={`translate(${agent.position.x}, ${agent.position.y})`}
      style={{ cursor: isPlaceholder ? "default" : "pointer" }}
      opacity={groupOpacity}
      onClick={() => !isPlaceholder && selectAgent(agent.id)}
      onMouseEnter={() => !isPlaceholder && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <g className={idleClassName} style={!isWalking ? { animationDuration: bobDuration } : undefined}>
        <g className={innerClassName} style={!isWalking && !hovered ? { animationDuration: swayDuration } : undefined}>
          {(isSelected || hovered) && <circle r={r + (isSelected ? 11 : 8)} fill={color} opacity={isSelected ? 0.18 : 0.12} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />}

          <StatusRing status={agent.status} r={r} color={color} isWalking={isWalking} isPlaceholder={isPlaceholder} hovered={hovered} />

          {!isPlaceholder && !isWalking && (
            <g opacity={hovered || isSelected ? 1 : 0.7}>
              <circle cx={-r * 0.72} cy={-r * 0.86} r={3.2} fill={color} className="status-spark" style={{ animationDelay: `${(idleSeed % 5) * 0.16}s` }} />
              <text x={-r * 0.72} y={-r * 0.84} textAnchor="middle" fontSize="7" fill="#fff">{emote}</text>
            </g>
          )}

          <defs>
            <clipPath id={clipId}>
              <circle r={r - 2} />
            </clipPath>
          </defs>
          <circle r={r - 2} fill={isDark ? "#1e293b" : "#f8fafc"} />
          <g clipPath={`url(#${clipId})`}>
            <AvatarFace data={avatarData} size={r * 2 - 4} blinkDuration={blinkDuration} mood={agent.status} />
          </g>

          {agent.isSubAgent && (
            <g transform={`translate(${r * 0.6}, ${r * 0.5})`}>
              <circle r={7} fill={isDark ? "#1e293b" : "#fff"} stroke={color} strokeWidth={1.2} />
              <text textAnchor="middle" dy="3.5" fontSize="9" fill={color} fontWeight="bold">S</text>
            </g>
          )}

          {agent.status === "thinking" && <ThinkingDots r={r} />}

          {agent.status === "error" && (
            <g transform={`translate(${r * 0.65}, ${-r * 0.65})`}>
              <circle r={7} fill="#ef4444" />
              <text textAnchor="middle" dy="4" fontSize="10" fill="#fff" fontWeight="bold">!</text>
            </g>
          )}

          {agent.status === "speaking" && <SpeakingIndicator r={r} />}

          {agent.status === "tool_calling" && agent.currentTool && (
            <foreignObject x={-54} y={r + 2} width={108} height={24} style={{ pointerEvents: "none" }}>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <span style={{ fontSize: "9px", fontWeight: 700, color: "#fff", backgroundColor: "#f97316", borderRadius: "999px", padding: "2px 8px", whiteSpace: "nowrap", maxWidth: "100px", overflow: "hidden", textOverflow: "ellipsis", boxShadow: "0 6px 16px rgba(249,115,22,0.32)" }}>
                  {agent.currentTool.name}
                </span>
              </div>
            </foreignObject>
          )}

          <foreignObject x={-64} y={r + (agent.status === "tool_calling" && agent.currentTool ? 20 : 5)} width={128} height={24} style={{ pointerEvents: "none" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span title={agent.name} style={{ fontSize: "11px", fontWeight: 600, color: isDark ? "#e2e8f0" : "#475569", backgroundColor: isDark ? "rgba(15,23,42,0.68)" : "rgba(255,255,255,0.82)", backdropFilter: "blur(8px)", borderRadius: "999px", padding: "2px 9px", whiteSpace: "nowrap", border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`, boxShadow: hovered ? "0 10px 22px rgba(15,23,42,0.16)" : "none" }}>
                {displayName}
              </span>
            </div>
          </foreignObject>

          {hovered && (
            <foreignObject x={-86} y={-r - 42} width={172} height={34} style={{ pointerEvents: "none" }}>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <span style={{ fontSize: "11px", fontWeight: 600, color: isDark ? "#f8fafc" : "#334155", backgroundColor: isDark ? "rgba(15,23,42,0.88)" : "rgba(255,255,255,0.92)", backdropFilter: "blur(10px)", borderRadius: "999px", padding: "5px 12px", whiteSpace: "nowrap", boxShadow: isDark ? "0 10px 24px rgba(0,0,0,0.32)" : "0 10px 24px rgba(15,23,42,0.12)", border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}` }}>
                  {agent.name} · {t(`agent.statusLabels.${agent.status}`)}
                </span>
              </div>
            </foreignObject>
          )}
        </g>
      </g>
    </g>
  );
});

function getAgentEmote(status: AgentVisualStatus, toolCallCount: number) {
  if (status === "speaking") return "💬";
  if (status === "thinking") return "✨";
  if (status === "tool_calling") return "⚙";
  if (status === "error") return "!";
  if (toolCallCount > 5) return "⚡";
  return "•";
}

function StatusRing({ status, r, color, isWalking, isPlaceholder, hovered }: { status: AgentVisualStatus; r: number; color: string; isWalking: boolean; isPlaceholder: boolean; hovered: boolean }) {
  const animStyle = isWalking || isPlaceholder ? {} : getStatusRingAnimation(status);
  const dashArray = isWalking ? "4 3" : isPlaceholder ? "6 3" : undefined;
  const strokeColor = isWalking ? "#3b82f6" : color;
  return (
    <circle
      r={r}
      fill="none"
      stroke={strokeColor}
      strokeWidth={hovered ? AVATAR.strokeWidth + 0.4 : AVATAR.strokeWidth}
      strokeDasharray={dashArray}
      style={{ transition: "stroke 300ms ease, stroke-width 180ms ease", ...animStyle }}
    />
  );
}

function getStatusRingAnimation(status: AgentVisualStatus): React.CSSProperties {
  switch (status) {
    case "thinking":
      return { animation: "agent-pulse 1.5s ease-in-out infinite" };
    case "tool_calling":
      return { animation: "agent-pulse 2s ease-in-out infinite", strokeDasharray: "6 3" };
    case "speaking":
      return { animation: "agent-pulse 1s ease-in-out infinite" };
    case "error":
      return { animation: "agent-blink 0.8s ease-in-out infinite" };
    case "spawning":
      return { animation: "agent-spawn 0.5s ease-out forwards" };
    default:
      return {};
  }
}

function ThinkingDots({ r }: { r: number }) {
  return (
    <g transform={`translate(${r * 0.55}, ${-r * 0.7})`}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={i * 5} cy={0} r={2} fill="#3b82f6" style={{ animation: `thinking-dots 1.2s ease-in-out ${i * 0.15}s infinite` }} />
      ))}
    </g>
  );
}

function SpeakingIndicator({ r }: { r: number }) {
  return (
    <g transform={`translate(${r * 0.55}, ${-r * 0.75})`}>
      <circle r={7} fill="#a855f7" opacity={0.9}>
        <animate attributeName="r" values="6;8;6" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.5;0.9" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <g transform="translate(-4.5,-4.5) scale(0.45)">
        <path fill="#fff" fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0110 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.102 41.102 0 01-3.55.414c-.28.02-.521.18-.643.413l-1.712 3.293a.75.75 0 01-1.33 0l-1.713-3.293a.783.783 0 00-.642-.413 41.108 41.108 0 01-3.55-.414C1.993 13.245 1 11.986 1 10.574V5.426c0-1.413.993-2.67 2.43-2.902z" clipRule="evenodd" />
      </g>
    </g>
  );
}

function AvatarFace({ data, size, blinkDuration, mood }: { data: SvgAvatarData; size: number; blinkDuration: string; mood: AgentVisualStatus }) {
  const s = size / 2;
  const faceRx = data.faceShape === "round" ? s * 0.8 : data.faceShape === "oval" ? s * 0.7 : s * 0.75;
  const faceRy = data.faceShape === "oval" ? s * 0.9 : faceRx;

  return (
    <g>
      <rect x={-s} y={s * 0.4} width={size} height={s * 1.2} fill={data.shirtColor} />
      <ellipse cx={0} cy={-s * 0.05} rx={faceRx} ry={faceRy} fill={data.skinColor} />
      <HairSvg style={data.hairStyle} color={data.hairColor} s={s} faceRx={faceRx} />
      <g className="agent-eye-blink" style={{ animationDuration: blinkDuration, transformOrigin: "center" }}>
        <EyesSvg style={data.eyeStyle} s={s} />
      </g>
      <MouthSvg s={s} mood={mood} />
    </g>
  );
}

function MouthSvg({ s, mood }: { s: number; mood: AgentVisualStatus }) {
  const y = s * 0.18;
  if (mood === "speaking") {
    return <ellipse cx={0} cy={y} rx={3.1} ry={2.8} fill="#7c2d12" opacity={0.8} className="mouth-chat" />;
  }
  if (mood === "thinking") {
    return <path d={`M -3 ${y} Q 0 ${y + 2} 3 ${y}`} fill="none" stroke="#7c2d12" strokeWidth={1.1} strokeLinecap="round" opacity={0.75} />;
  }
  if (mood === "error") {
    return <path d={`M -3 ${y + 2} Q 0 ${y - 1} 3 ${y + 2}`} fill="none" stroke="#7c2d12" strokeWidth={1.1} strokeLinecap="round" opacity={0.75} />;
  }
  return <path d={`M -3 ${y} Q 0 ${y + 1.8} 3 ${y}`} fill="none" stroke="#7c2d12" strokeWidth={1.1} strokeLinecap="round" opacity={0.68} />;
}

function HairSvg({ style, color, s, faceRx }: { style: SvgAvatarData["hairStyle"]; color: string; s: number; faceRx: number }) {
  switch (style) {
    case "short":
      return <ellipse cx={0} cy={-s * 0.55} rx={faceRx * 0.95} ry={s * 0.45} fill={color} />;
    case "spiky":
      return (
        <g>
          <ellipse cx={0} cy={-s * 0.55} rx={faceRx * 0.9} ry={s * 0.4} fill={color} />
          {[-0.4, -0.15, 0.1, 0.35].map((off) => <polygon key={off} points={`${off * s * 2},-${s * 0.85} ${off * s * 2 - 3},-${s * 0.5} ${off * s * 2 + 3},-${s * 0.5}`} fill={color} />)}
        </g>
      );
    case "side-part":
      return (
        <g>
          <ellipse cx={-s * 0.1} cy={-s * 0.55} rx={faceRx} ry={s * 0.45} fill={color} />
          <rect x={faceRx * 0.3} y={-s * 0.9} width={faceRx * 0.5} height={s * 0.3} rx={3} fill={color} />
        </g>
      );
    case "curly":
      return <g>{[[-0.35, -0.7], [0, -0.78], [0.35, -0.7], [-0.5, -0.45], [0.5, -0.45]].map(([ox, oy], i) => <circle key={i} cx={ox * s} cy={oy * s} r={s * 0.22} fill={color} />)}</g>;
    case "buzz":
      return <ellipse cx={0} cy={-s * 0.45} rx={faceRx * 0.85} ry={s * 0.35} fill={color} opacity={0.7} />;
    default:
      return null;
  }
}

function EyesSvg({ style, s }: { style: SvgAvatarData["eyeStyle"]; s: number }) {
  const ey = -s * 0.08;
  const gap = s * 0.28;
  switch (style) {
    case "dot":
      return <g><circle cx={-gap} cy={ey} r={2} fill="#333" /><circle cx={gap} cy={ey} r={2} fill="#333" /></g>;
    case "line":
      return <g><line x1={-gap - 3} y1={ey} x2={-gap + 3} y2={ey} stroke="#333" strokeWidth={1.5} strokeLinecap="round" /><line x1={gap - 3} y1={ey} x2={gap + 3} y2={ey} stroke="#333" strokeWidth={1.5} strokeLinecap="round" /></g>;
    case "wide":
      return <g><ellipse cx={-gap} cy={ey} rx={3} ry={2.5} fill="#fff" stroke="#333" strokeWidth={0.8} /><circle cx={-gap} cy={ey} r={1.2} fill="#333" /><ellipse cx={gap} cy={ey} rx={3} ry={2.5} fill="#fff" stroke="#333" strokeWidth={0.8} /><circle cx={gap} cy={ey} r={1.2} fill="#333" /></g>;
    default:
      return null;
  }
}
