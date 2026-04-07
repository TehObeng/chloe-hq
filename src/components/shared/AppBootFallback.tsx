import { Loader2 } from "lucide-react";

export function AppBootFallback({ label = "Loading Chloe HQ…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(192,132,252,0.18),transparent_42%),linear-gradient(180deg,#fff9fb,#f8fafc)] px-6 dark:bg-[radial-gradient(circle_at_top,rgba(192,132,252,0.18),transparent_42%),linear-gradient(180deg,#020617,#111827)]">
      <div className="flex items-center gap-3 rounded-full border border-white/60 bg-white/82 px-5 py-3 text-sm font-medium text-slate-700 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/82 dark:text-slate-200">
        <Loader2 className="h-4 w-4 animate-spin" />
        {label}
      </div>
    </div>
  );
}
