import { Home, Bot, Radio, Puzzle, Clock, Settings, Sparkles, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { RestartBanner } from "@/components/shared/RestartBanner";
import { TopBar } from "./TopBar";

export function ConsoleLayout() {
  const { t } = useTranslation("layout");
  const location = useLocation();
  const navigate = useNavigate();
  const isChatRoute = location.pathname === "/chat";

  const sidebarNavItems = [
    { path: "/dashboard", labelKey: "consoleNav.dashboard", icon: Home },
    { path: "/agents", labelKey: "consoleNav.agents", icon: Bot },
    { path: "/channels", labelKey: "consoleNav.channels", icon: Radio },
    { path: "/skills", labelKey: "consoleNav.skills", icon: Puzzle },
    { path: "/cron", labelKey: "consoleNav.cron", icon: Clock },
    { path: "/settings", labelKey: "consoleNav.settings", icon: Settings },
  ] as const;

  return (
    <div className="flex h-screen w-screen flex-col text-gray-900 dark:text-gray-100" style={{ background: "var(--shell-bg)" }}>
      <RestartBanner />
      <TopBar />
      <div className="relative flex flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-80">
          <div className="absolute left-[8%] top-[7%] h-64 w-64 rounded-full bg-fuchsia-300/12 blur-3xl dark:bg-fuchsia-400/10" />
          <div className="absolute bottom-[10%] right-[6%] h-80 w-80 rounded-full bg-sky-300/10 blur-3xl dark:bg-sky-400/10" />
        </div>
        {!isChatRoute && (
          <nav
            className="relative z-10 flex w-[320px] shrink-0 flex-col border-r px-5 py-6 2xl:w-[340px]"
            style={{ borderColor: "var(--shell-border)", background: "var(--shell-panel)" }}
          >
            <div className="mb-5 rounded-[30px] border border-white/45 bg-[linear-gradient(145deg,rgba(255,255,255,0.78),rgba(255,245,251,0.48))] p-4 shadow-[0_24px_60px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--shell-text-muted)" }}>
                    <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" />
                    Mission Console
                  </div>
                  <div className="mt-2 text-xl font-semibold text-gray-900 dark:text-gray-100">Operate Chloe HQ like it belongs here</div>
                  <p className="mt-2 text-sm leading-6" style={{ color: "var(--shell-text-muted)" }}>
                    Admin tools, channels, and configuration now sit inside the same premium shell language as the office and command room.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/45 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/8 dark:text-slate-200">
                  Live
                </div>
              </div>

              <div className="mt-4 rounded-[22px] border border-white/40 bg-slate-950/90 p-4 text-white shadow-[0_18px_40px_rgba(15,23,42,0.22)] dark:border-white/10">
                <div className="text-[11px] uppercase tracking-[0.22em] text-white/55">HQ posture</div>
                <div className="mt-2 text-base font-semibold">Control surfaces, not admin clutter</div>
                <div className="mt-2 flex items-center gap-2 text-xs text-white/65">
                  <ArrowRight className="h-3.5 w-3.5" />
                  Everything here should feel like the back room of the same product.
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/40 bg-white/48 p-2 shadow-[0_14px_40px_rgba(15,23,42,0.08)] dark:border-white/8 dark:bg-white/5">
              {sidebarNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`mb-1 flex w-full items-center gap-3 rounded-[22px] px-4 py-3 text-sm transition-all last:mb-0 ${
                      isActive
                        ? "bg-slate-900 font-medium text-white shadow-[0_12px_24px_rgba(15,23,42,0.22)] dark:bg-white dark:text-slate-950"
                        : "text-gray-600 hover:bg-white/78 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/8 dark:hover:text-gray-100"
                    }`}
                  >
                    <span className={`flex h-10 w-10 items-center justify-center rounded-[18px] ${isActive ? "bg-white/14 dark:bg-slate-200" : "bg-white/80 dark:bg-white/8"}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 text-left">{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
        <main className="relative z-10 flex-1 overflow-auto">
          <div className={isChatRoute ? "h-full p-4 md:p-6 xl:p-7" : "mx-auto max-w-[1440px] p-4 md:p-6 xl:p-8 2xl:px-10"}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
