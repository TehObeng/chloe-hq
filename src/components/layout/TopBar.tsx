import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import type { ConnectionStatus, ThemeMode, PageId } from "@/gateway/types";
import { useOfficeStore } from "@/store/office-store";

const APP_VERSION = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev";

function getStatusConfig(
  t: (key: string) => string,
): Record<ConnectionStatus, { color: string; pulse: boolean; label: string }> {
  return {
    connecting: { color: "#eab308", pulse: true, label: t("common:status.connecting") },
    connected: { color: "#22c55e", pulse: false, label: t("common:status.connected") },
    reconnecting: { color: "#f97316", pulse: true, label: t("common:status.reconnecting") },
    disconnected: { color: "#6b7280", pulse: false, label: t("common:status.disconnected") },
    error: { color: "#ef4444", pulse: false, label: t("common:status.error") },
  };
}

interface TopBarProps {
  isMobile?: boolean;
}

export function TopBar({ isMobile = false }: TopBarProps) {
  const { t } = useTranslation("layout");
  const connectionStatus = useOfficeStore((s) => s.connectionStatus);
  const connectionError = useOfficeStore((s) => s.connectionError);
  const metrics = useOfficeStore((s) => s.globalMetrics);
  const theme = useOfficeStore((s) => s.theme);
  const setTheme = useOfficeStore((s) => s.setTheme);
  const currentPage = useOfficeStore((s) => s.currentPage);

  const statusCfg = getStatusConfig(t)[connectionStatus];
  const isOfficePage = currentPage === "office";

  return (
    <header
      className={`border-b backdrop-blur-xl ${isMobile ? "px-3 py-3" : "grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 px-5"}`}
      style={{
        borderColor: "var(--shell-border)",
        background: "var(--shell-panel)",
        boxShadow: "0 18px 48px rgba(104, 79, 136, 0.1)",
      }}
    >
      {isMobile ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <BrandSection metrics={metrics} isOfficePage={isOfficePage} isMobile={isMobile} />
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle theme={theme} setTheme={setTheme} />
              <LanguageSwitcher />
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <TopNav currentPage={currentPage} isMobile={isMobile} />
            <ConnectionIndicator
              statusCfg={statusCfg}
              connectionError={connectionError}
              connectionStatus={connectionStatus}
              compact
            />
          </div>
        </div>
      ) : (
        <>
          <div className="min-w-0">
            <BrandSection metrics={metrics} isOfficePage={isOfficePage} isMobile={isMobile} />
          </div>
          <TopNav currentPage={currentPage} />
          <div className="ml-auto flex items-center gap-3 justify-self-end">
            <ThemeToggle theme={theme} setTheme={setTheme} />
            <LanguageSwitcher />
            <ConnectionIndicator
              statusCfg={statusCfg}
              connectionError={connectionError}
              connectionStatus={connectionStatus}
            />
          </div>
        </>
      )}
    </header>
  );
}

function BrandSection({
  metrics,
  isOfficePage,
  isMobile,
}: {
  metrics: { activeAgents: number; totalAgents: number; totalTokens: number };
  isOfficePage: boolean;
  isMobile?: boolean;
}) {
  const { t } = useTranslation("layout");

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-[18px] text-sm font-semibold text-white shadow-[0_12px_30px_rgba(181,148,244,0.32)]"
        style={{ background: "linear-gradient(135deg, var(--shell-accent), var(--shell-gold))" }}
      >
        C
      </div>
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold tracking-tight text-gray-800 dark:text-gray-100">
          Chloe HQ
        </h1>
        <p className="truncate text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--shell-text-muted)" }}>
          Private mission control for Chloe and crew
        </p>
      </div>
      {!isMobile && (
        <span
          className="rounded-full px-2 py-1 text-[10px] tabular-nums"
          style={{ background: "var(--shell-accent-soft)", color: "var(--shell-text-muted)" }}
        >
          v{APP_VERSION}
        </span>
      )}
      {isOfficePage && !isMobile && (
        <div className="ml-2 hidden items-center gap-5 text-xs xl:flex" style={{ color: "var(--shell-text-muted)" }}>
          <span>
            {t("topbar.activeCountText")}{" "}
            <strong className="text-gray-700 dark:text-gray-300">
              {metrics.activeAgents}/{metrics.totalAgents}
            </strong>
          </span>
          <span>
            {t("topbar.tokensLabel")}{" "}
            <strong className="text-gray-700 dark:text-gray-300">
              {formatTokens(metrics.totalTokens)}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}

function TopNav({ currentPage, isMobile = false }: { currentPage: PageId; isMobile?: boolean }) {
  const { t } = useTranslation("layout");
  const navigate = useNavigate();
  const isOfficePage = currentPage === "office";
  const isChatPage = currentPage === "chat";
  const isConsolePage = !isOfficePage && !isChatPage;

  const items: { active: boolean; label: string; onClick: () => void }[] = [
    { active: isOfficePage, label: t("topbar.office"), onClick: () => navigate("/") },
    { active: isChatPage, label: t("topbar.chat"), onClick: () => navigate("/chat") },
    { active: isConsolePage, label: t("topbar.console"), onClick: () => navigate("/dashboard") },
  ];

  return (
    <nav
      aria-label={t("topbar.navigation")}
      className={`flex items-center gap-1 rounded-full border border-white/40 bg-white/55 p-1 shadow-sm dark:border-white/8 dark:bg-white/5 ${isMobile ? "min-w-max" : ""}`}
    >
      {items.map((item) => (
        <button
          key={item.label}
          onClick={item.onClick}
          className={`relative rounded-full ${isMobile ? "px-3 py-1.5 text-xs" : "px-4 py-1.5 text-sm"} font-medium transition-colors ${
            item.active
              ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950"
              : "text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300"
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

function ConnectionIndicator({
  statusCfg,
  connectionError,
  connectionStatus,
  compact = false,
}: {
  statusCfg: { color: string; pulse: boolean; label: string };
  connectionError: string | null;
  connectionStatus: ConnectionStatus;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border border-white/40 bg-white/55 shadow-sm dark:border-white/8 dark:bg-white/5 ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5"}`}
    >
      <div
        className="h-2.5 w-2.5 rounded-full"
        style={{
          backgroundColor: statusCfg.color,
          animation: statusCfg.pulse ? "pulse 1.5s ease-in-out infinite" : "none",
        }}
      />
      <span className={`${compact ? "text-xs" : "text-sm"} text-gray-500 dark:text-gray-400`}>
        {connectionError && connectionStatus === "error" ? connectionError : statusCfg.label}
      </span>
    </div>
  );
}

function ThemeToggle({ theme, setTheme }: { theme: ThemeMode; setTheme: (t: ThemeMode) => void }) {
  const { t } = useTranslation("layout");

  return (
    <button
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      title={theme === "light" ? t("topbar.theme.switchToDark") : t("topbar.theme.switchToLight")}
      className="ml-2 flex h-9 w-9 items-center justify-center rounded-full border border-white/45 text-base transition-colors dark:border-white/10"
      style={{ background: "var(--shell-accent-soft)" }}
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
}

function formatTokens(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1)}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1)}k`;
  }
  return String(n);
}
