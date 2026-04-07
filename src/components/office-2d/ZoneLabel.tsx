import { useTranslation } from "react-i18next";
import { ZONES } from "@/lib/constants";
import { useOfficeStore } from "@/store/office-store";

interface ZoneLabelProps {
  zone: { x: number; y: number; width: number; height: number; label: string };
  zoneKey: keyof typeof ZONES;
  active?: boolean;
  hovered?: boolean;
  count?: number;
}

export function ZoneLabel({ zone, zoneKey, active = false, hovered = false, count = 0 }: ZoneLabelProps) {
  const { t } = useTranslation("common");
  const theme = useOfficeStore((s) => s.theme);
  const isDark = theme === "dark";
  const textColor = active ? (isDark ? "#f8fafc" : "#1e293b") : isDark ? "#94a3b8" : "#64748b";
  const pillBg = active ? (isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.82)") : hovered ? (isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.68)") : "transparent";

  return (
    <g style={{ pointerEvents: "none" }}>
      <foreignObject x={zone.x + 12} y={zone.y + 10} width={220} height={60}>
        <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: "6px", borderRadius: "18px", padding: "8px 12px", background: pillBg, backdropFilter: active || hovered ? "blur(8px)" : undefined, border: active || hovered ? `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)"}` : "1px solid transparent", boxShadow: active ? (isDark ? "0 10px 24px rgba(0,0,0,0.22)" : "0 10px 24px rgba(15,23,42,0.08)") : "none" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, color: textColor, fontFamily: "system-ui, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {t(`zones.${zoneKey}`)}
          </span>
          <span style={{ fontSize: "10px", fontWeight: 700, color: active ? (isDark ? "#fef3c7" : "#92400e") : isDark ? "#cbd5e1" : "#64748b", background: active ? (isDark ? "rgba(251,191,36,0.18)" : "rgba(251,191,36,0.18)") : isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)", padding: "2px 7px", borderRadius: "999px" }}>
            {count}
          </span>
          </div>
          {(hovered || active) && (
            <span style={{ fontSize: "10px", fontWeight: 600, color: isDark ? "#cbd5e1" : "#64748b", fontFamily: "system-ui, sans-serif", letterSpacing: "0.04em" }}>
              {active ? "Room selected" : "Click to focus room"}
            </span>
          )}
        </div>
      </foreignObject>
    </g>
  );
}
