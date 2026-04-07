export const PALETTE = [
  "#d7b16d",
  "#d59ab6",
  "#b594f4",
  "#9dc0ff",
  "#8cc7bd",
  "#e8b28a",
  "#c49ae8",
  "#f0c987",
  "#9fa8ff",
  "#f1a8c4",
  "#a7d4c4",
  "#d9b6ff",
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    hash = ((hash << 5) - hash + ch) | 0;
  }
  return Math.abs(hash);
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export interface AvatarInfo {
  backgroundColor: string;
  textColor: string;
  initial: string;
}

export function generateAvatar(agentId: string, agentName?: string): AvatarInfo {
  const hash = hashString(agentId);
  const backgroundColor = PALETTE[hash % PALETTE.length];
  const textColor = luminance(backgroundColor) > 0.5 ? "#000000" : "#ffffff";

  const displayName = agentName ?? agentId;
  const initial = displayName.charAt(0).toUpperCase() || "?";

  return { backgroundColor, textColor, initial };
}

/** Deterministic hex color for 3D MeshStandardMaterial */
export function generateAvatar3dColor(agentId: string): string {
  const hash = hashString(agentId);
  return PALETTE[hash % PALETTE.length];
}

// --- SVG Avatar ---

export type FaceShape = "round" | "square" | "oval";
export type HairStyle = "short" | "spiky" | "side-part" | "curly" | "buzz";
export type EyeStyle = "dot" | "line" | "wide";

const FACE_SHAPES: FaceShape[] = ["round", "square", "oval"];
const HAIR_STYLES: HairStyle[] = ["short", "spiky", "side-part", "curly", "buzz"];
const EYE_STYLES: EyeStyle[] = ["dot", "line", "wide"];
const SKIN_COLORS = ["#fde6d1", "#f6cfb0", "#dba67f", "#ae7854", "#74482f", "#ffe5cc"];
const HAIR_COLORS = ["#3a2430", "#5a3a24", "#8b5e3c", "#d9b36f", "#6d4ea3"];

export interface SvgAvatarData {
  faceShape: FaceShape;
  hairStyle: HairStyle;
  eyeStyle: EyeStyle;
  skinColor: string;
  hairColor: string;
  shirtColor: string;
}

export function generateSvgAvatar(agentId: string): SvgAvatarData {
  const h = hashString(agentId);
  const bits = (offset: number, count: number) => (h >>> offset) % count;

  return {
    faceShape: FACE_SHAPES[bits(0, FACE_SHAPES.length)],
    hairStyle: HAIR_STYLES[bits(3, HAIR_STYLES.length)],
    eyeStyle: EYE_STYLES[bits(6, EYE_STYLES.length)],
    skinColor: SKIN_COLORS[bits(8, SKIN_COLORS.length)],
    hairColor: HAIR_COLORS[bits(11, HAIR_COLORS.length)],
    shirtColor: PALETTE[h % PALETTE.length],
  };
}
