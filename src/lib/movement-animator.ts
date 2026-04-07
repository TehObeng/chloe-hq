import { OFFICE, ZONES, CORRIDOR_ENTRANCE } from "./constants";
import type { AgentZone } from "@/gateway/types";

export const WALK_SPEED_SVG = 120;
export const MIN_WALK_DURATION = 1.5;

const corridorCenter = {
  x: OFFICE.x + OFFICE.width / 2,
  y: OFFICE.y + OFFICE.height / 2,
};

const CORRIDOR_NODES = {
  north: { x: corridorCenter.x, y: OFFICE.y + 124 },
  center: corridorCenter,
  south: { x: corridorCenter.x, y: OFFICE.y + OFFICE.height - 112 },
  westMeeting: { x: ZONES.desk.x + ZONES.desk.width + 48, y: ZONES.meeting.y + ZONES.meeting.height / 2 },
  westHotDesk: { x: ZONES.hotDesk.x - 48, y: ZONES.hotDesk.y + ZONES.hotDesk.height / 2 },
  eastDesk: { x: ZONES.desk.x + ZONES.desk.width + 48, y: ZONES.desk.y + ZONES.desk.height / 2 },
  eastMeeting: { x: ZONES.meeting.x - 48, y: ZONES.meeting.y + ZONES.meeting.height / 2 },
  westLounge: { x: ZONES.lounge.x + 140, y: ZONES.lounge.y - 46 },
  eastLounge: { x: ZONES.lounge.x + ZONES.lounge.width - 140, y: ZONES.lounge.y - 46 },
};

/**
 * Door points: where each zone connects to the corridor (center of zone's corridor edge).
 */
const DOOR_POINTS: Record<AgentZone, { x: number; y: number }> = {
  desk: { x: ZONES.desk.x + ZONES.desk.width + 26, y: ZONES.desk.y + ZONES.desk.height / 2 },
  meeting: { x: ZONES.meeting.x - 26, y: ZONES.meeting.y + ZONES.meeting.height / 2 },
  hotDesk: { x: ZONES.hotDesk.x + ZONES.hotDesk.width / 2, y: ZONES.hotDesk.y - 26 },
  lounge: { x: ZONES.lounge.x + ZONES.lounge.width / 2, y: ZONES.lounge.y - 26 },
  corridor: { ...CORRIDOR_ENTRANCE },
};

/**
 * Each zone connects to the corridor at specific edges.
 * desk (top-left) → bottom edge & right edge
 * meeting (top-right) → bottom edge & left edge
 * hotDesk (bottom-left) → top edge & right edge
 * lounge (bottom-right) → top edge & left edge
 */
function getZoneDoorPoint(zone: AgentZone): { x: number; y: number } {
  return DOOR_POINTS[zone] ?? { ...CORRIDOR_ENTRANCE };
}

function corridorWaypoints(zone: AgentZone): Array<{ x: number; y: number }> {
  switch (zone) {
    case "desk":
      return [CORRIDOR_NODES.eastDesk, CORRIDOR_NODES.north, CORRIDOR_NODES.center];
    case "meeting":
      return [CORRIDOR_NODES.eastMeeting, CORRIDOR_NODES.north, CORRIDOR_NODES.center];
    case "hotDesk":
      return [CORRIDOR_NODES.center, CORRIDOR_NODES.westHotDesk];
    case "lounge":
      return [CORRIDOR_NODES.south, CORRIDOR_NODES.center];
    case "corridor":
    default:
      return [CORRIDOR_NODES.south, CORRIDOR_NODES.center];
  }
}

/**
 * Generate a waypoint path from `from` to `to` through the office corridor.
 * Path goes: from → fromDoor → (corridor waypoints) → toDoor → to
 */
export function planWalkPath(
  from: { x: number; y: number },
  to: { x: number; y: number },
  fromZone: AgentZone,
  toZone: AgentZone,
): Array<{ x: number; y: number }> {
  if (fromZone === toZone) {
    return [{ ...from }, { ...to }];
  }

  const fromDoor = getZoneDoorPoint(fromZone);
  const toDoor = getZoneDoorPoint(toZone);
  const path = [{ ...from }, fromDoor, ...corridorWaypoints(fromZone), ...corridorWaypoints(toZone).slice().reverse(), toDoor, { ...to }];

  return path.filter((point, index, arr) => index === 0 || point.x !== arr[index - 1].x || point.y !== arr[index - 1].y);
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Total length of a polyline path */
export function pathLength(path: Array<{ x: number; y: number }>): number {
  let len = 0;
  for (let i = 1; i < path.length; i++) {
    len += distance(path[i - 1], path[i]);
  }
  return len;
}

/** Calculate walk duration based on path length and speed, with minimum duration guarantee */
export function calculateWalkDuration(path: Array<{ x: number; y: number }>): number {
  const len = pathLength(path);
  const naturalDuration = len / WALK_SPEED_SVG;
  return Math.max(naturalDuration, MIN_WALK_DURATION);
}

/**
 * Interpolate a position along a polyline path given progress [0, 1].
 * Progress is distance-proportional (not segment-proportional).
 */
export function interpolatePathPosition(
  path: Array<{ x: number; y: number }>,
  progress: number,
): { x: number; y: number } {
  if (path.length === 0) return { x: 0, y: 0 };
  if (progress <= 0) return { ...path[0] };
  if (progress >= 1) return { ...path[path.length - 1] };

  const totalLen = pathLength(path);
  if (totalLen === 0) return { ...path[0] };

  const targetDist = progress * totalLen;
  let accumulated = 0;

  for (let i = 1; i < path.length; i++) {
    const segLen = distance(path[i - 1], path[i]);
    if (accumulated + segLen >= targetDist) {
      const segProgress = segLen > 0 ? (targetDist - accumulated) / segLen : 0;
      return {
        x: path[i - 1].x + (path[i].x - path[i - 1].x) * segProgress,
        y: path[i - 1].y + (path[i].y - path[i - 1].y) * segProgress,
      };
    }
    accumulated += segLen;
  }

  return { ...path[path.length - 1] };
}

// Re-export for tests
export { corridorCenter, getZoneDoorPoint, DOOR_POINTS };
