import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";
import { ChatDialog } from "@/components/chat/ChatDialog";
import { ChatDockBar } from "@/components/chat/ChatDockBar";
import { RestartBanner } from "@/components/shared/RestartBanner";
import { ToastContainer } from "@/components/shared/ToastContainer";
import { useOfficeStore } from "@/store/office-store";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

interface AppShellProps {
  children?: ReactNode;
  isMobile?: boolean;
}

export function AppShell({ children, isMobile = false }: AppShellProps) {
  const { t } = useTranslation("layout");
  const sidebarCollapsed = useOfficeStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useOfficeStore((s) => s.setSidebarCollapsed);
  const currentPage = useOfficeStore((s) => s.currentPage);

  const initEventHistory = useOfficeStore((s) => s.initEventHistory);
  const hideSidebar = currentPage === "chat";

  useEffect(() => {
    if (isMobile) {
      setSidebarCollapsed(true);
    }
  }, [isMobile, setSidebarCollapsed]);

  // Restore event history from IndexedDB on mount
  useEffect(() => {
    initEventHistory();
  }, [initEventHistory]);

  const content = children ?? <Outlet />;

  return (
    <div className="flex h-screen w-screen flex-col bg-[var(--shell-bg)] text-gray-900 dark:text-gray-100">
      <RestartBanner />
      <TopBar isMobile={isMobile} />
      <ToastContainer />
      <div className="relative flex flex-1 overflow-hidden">
        <main className="relative flex flex-1 flex-col overflow-hidden">
          <div className="relative flex-1 overflow-hidden">{content}</div>
          <ChatDialog />
          {!hideSidebar && !isMobile && <ChatDockBar />}
        </main>
        {!hideSidebar && (isMobile ? (
          <>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="fixed bottom-3 left-1/2 z-20 flex h-11 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-center rounded-full border border-white/50 bg-white/82 shadow-[0_18px_45px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/78"
              aria-label={sidebarCollapsed ? t("sidebar.expandSidebar") : t("sidebar.collapseSidebar")}
            >
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
                <div className="h-1.5 w-10 rounded-full bg-gray-300 dark:bg-gray-600" />
                HQ Context
              </div>
            </button>
            {!sidebarCollapsed && (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSidebarCollapsed(true)}
                  onKeyDown={(e) => e.key === "Escape" && setSidebarCollapsed(true)}
                  className="fixed inset-0 z-30 bg-black/30"
                  aria-label={t("sidebar.closeSidebar")}
                />
                <aside className="fixed inset-x-3 bottom-16 top-14 z-40 overflow-hidden rounded-[28px] border border-white/50 bg-white/88 shadow-[0_24px_70px_rgba(15,23,42,0.24)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/88">
                  <Sidebar />
                </aside>
              </>
            )}
          </>
        ) : (
          <Sidebar />
        ))}
      </div>
    </div>
  );
}
