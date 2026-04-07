import type { AgentVisualStatus } from "@/gateway/types";
import i18n from "@/i18n";

export const SVG_WIDTH = 1200;
export const SVG_HEIGHT = 700;

// Connected office floor plan with a central corridor spine and dedicated rooms.
export const OFFICE = {
  x: 30,
  y: 20,
  width: SVG_WIDTH - 60,
  height: SVG_HEIGHT - 40,
  wallThickness: 6,
  cornerRadius: 18,
  corridorWidth: 92,
} as const;

const southBandY = OFFICE.y + OFFICE.height - 228;
const westRoomWidth = 356;
const eastRoomWidth = 290;
const middleRoomWidth = OFFICE.width - westRoomWidth - eastRoomWidth - OFFICE.corridorWidth * 2;
const missionY = OFFICE.y + 26;
const hotDeskY = OFFICE.y + 240;
const loungeY = southBandY + 18;
const strategyY = OFFICE.y + 86;
const westCorridorX = OFFICE.x + westRoomWidth;
const eastCorridorX = OFFICE.x + OFFICE.width - eastRoomWidth - OFFICE.corridorWidth;

export const ZONES = {
  desk: { x: OFFICE.x + 18, y: missionY, width: westRoomWidth - 36, height: 336, label: "Mission Control" },
  meeting: { x: eastCorridorX + OFFICE.corridorWidth + 18, y: strategyY, width: eastRoomWidth - 36, height: 286, label: "Strategy Room" },
  hotDesk: { x: westCorridorX + OFFICE.corridorWidth + 16, y: hotDeskY, width: middleRoomWidth - 32, height: 210, label: "Automation Pods" },
  lounge: { x: OFFICE.x + 26, y: loungeY, width: westRoomWidth + OFFICE.corridorWidth + middleRoomWidth - 46, height: 164, label: "Chloe Lounge" },
} as const;

// Corridor entrance point: bottom center of the building (main entrance door)
export const CORRIDOR_ENTRANCE = {
  x: OFFICE.x + OFFICE.width / 2,
  y: OFFICE.y + OFFICE.height - 30,
} as const;

// Corridor center crossing point
export const CORRIDOR_CENTER = {
  x: OFFICE.x + OFFICE.width / 2,
  y: OFFICE.y + OFFICE.height / 2,
} as const;

export const ZONE_COLORS = {
  desk: "#f6efe8",
  meeting: "#f4ecf8",
  hotDesk: "#f8f2ea",
  lounge: "#f7f1df",
  corridor: "#f4efe9",
  wall: "#b89d6f",
} as const;

export const ZONE_COLORS_DARK = {
  desk: "#251f2f",
  meeting: "#2d2238",
  hotDesk: "#30251f",
  lounge: "#332b1f",
  corridor: "#16131d",
  wall: "#c8a96b",
} as const;

/** A2A 工具名称集合：主 Agent 通过这些工具指派/联络其他主 Agent（非 sub-agent）进行协作 */
export const A2A_TOOL_NAMES = new Set([
  "sessions_send",
  "sessions_spawn",
  "session_message",
  "sessions_create",
]);

export const STATUS_COLORS: Record<AgentVisualStatus, string> = {
  idle: "#22c55e",
  thinking: "#3b82f6",
  tool_calling: "#f97316",
  speaking: "#a855f7",
  spawning: "#06b6d4",
  error: "#ef4444",
  offline: "#6b7280",
};

export const STATUS_LABELS: Record<AgentVisualStatus, string> = {
  idle: "空闲",
  thinking: "思考中",
  tool_calling: "工具调用",
  speaking: "回复中",
  spawning: "创建中",
  error: "错误",
  offline: "离线",
};

export function getZoneLabel(zone: keyof typeof ZONES): string {
  return i18n.t(`common:zones.${zone}`);
}

export function getStatusLabel(status: AgentVisualStatus): string {
  return i18n.t(`common:agent.statusLabels.${status}`);
}

export const DESK_GRID_COLS = 4;
export const DESK_GRID_ROWS = 3;
export const DESK_MAX_AGENTS = DESK_GRID_COLS * DESK_GRID_ROWS;

export const HOT_DESK_GRID_COLS = 4;
export const HOT_DESK_GRID_ROWS = 3;

export const MIN_DESK_WIDTH = 100;
export const DEFAULT_MAX_SUB_AGENTS = 8;

// 家具尺寸常量 (flat isometric 2D)
export const FURNITURE = {
  desk: { width: 100, height: 60 },
  chair: { size: 30 },
  meetingTable: { minRadius: 60, maxRadius: 100 },
  sofa: { width: 110, height: 50 },
  plant: { width: 28, height: 36 },
  coffeeCup: { size: 14 },
} as const;

// 工位单元（Desk + Chair + AgentAvatar）
export const DESK_UNIT = {
  width: 140,
  height: 110,
  avatarRadius: 20,
  avatarOffsetY: -8,
} as const;

// Agent 头像
export const AVATAR = {
  radius: 20,
  selectedRadius: 24,
  strokeWidth: 3,
  nameLabelMaxChars: 12,
} as const;

// 3D 场景常量
// SVG 1200×700 maps to 3D building 16×12 world units
export const SCALE_X_2D_TO_3D = 16 / SVG_WIDTH;
export const SCALE_Z_2D_TO_3D = 12 / SVG_HEIGHT;
export const SCALE_2D_TO_3D = 0.01; // legacy — kept for tests
export const DESK_HEIGHT = 0.42;
export const CHARACTER_Y = 0;
export const MEETING_TABLE_RADIUS = 1.2;
export const MEETING_SEAT_RADIUS = 1.7;
