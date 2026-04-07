import { Radio, Wrench, Clock, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const NAV_ITEMS = [
  {
    path: "/channels",
    icon: Radio,
    titleKey: "console:channels.title",
    descKey: "console:channels.description",
  },
  {
    path: "/skills",
    icon: Wrench,
    titleKey: "console:skills.title",
    descKey: "console:skills.description",
  },
  {
    path: "/cron",
    icon: Clock,
    titleKey: "console:cron.title",
    descKey: "console:cron.description",
  },
  {
    path: "/settings",
    icon: Settings,
    titleKey: "console:settings.title",
    descKey: "console:settings.description",
  },
];

export function QuickNavGrid() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.path}
          type="button"
          onClick={() => navigate(item.path)}
          className="group flex flex-col items-start gap-3 rounded-[24px] border p-4 text-left transition hover:-translate-y-0.5 hover:bg-white/90 dark:hover:bg-white/10"
          style={{
            borderColor: "var(--shell-border)",
            background: "var(--shell-panel-strong)",
            boxShadow: "0 18px 40px rgba(15,23,42,0.08)",
          }}
        >
          <div className="flex w-full items-center justify-between gap-3">
            <div className="rounded-2xl border border-white/45 bg-white/70 p-2.5 dark:border-white/10 dark:bg-white/10">
              <item.icon className="h-5 w-5" style={{ color: "var(--shell-accent)" }} />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-400 transition group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300">
              Open
            </span>
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {t(item.titleKey)}
            </div>
            <div className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400 line-clamp-2">
              {t(item.descKey)}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
