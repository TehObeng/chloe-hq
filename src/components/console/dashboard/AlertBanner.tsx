import { AlertTriangle, XCircle } from "lucide-react";

interface AlertBannerProps {
  variant: "warning" | "error";
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const VARIANT_STYLES = {
  warning:
    "border-amber-300/70 bg-[linear-gradient(135deg,rgba(251,191,36,0.14),rgba(255,255,255,0.7))] text-amber-900 dark:border-amber-500/30 dark:bg-[linear-gradient(135deg,rgba(120,53,15,0.45),rgba(255,255,255,0.04))] dark:text-amber-200",
  error:
    "border-red-300/70 bg-[linear-gradient(135deg,rgba(248,113,113,0.14),rgba(255,255,255,0.7))] text-red-900 dark:border-red-500/30 dark:bg-[linear-gradient(135deg,rgba(127,29,29,0.45),rgba(255,255,255,0.04))] dark:text-red-200",
};

export function AlertBanner({ variant, message, actionLabel, onAction }: AlertBannerProps) {
  const Icon = variant === "warning" ? AlertTriangle : XCircle;

  return (
    <div
      className={`flex items-center gap-3 rounded-[22px] border px-4 py-3 text-sm shadow-[0_16px_36px_rgba(15,23,42,0.08)] ${VARIANT_STYLES[variant]}`}
    >
      <div className="rounded-2xl border border-white/45 bg-white/55 p-2 dark:border-white/10 dark:bg-white/8">
        <Icon className="h-4 w-4 flex-shrink-0" />
      </div>
      <span className="flex-1 leading-6">{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full border border-current/15 px-3 py-1 text-xs font-medium hover:bg-white/35 dark:hover:bg-white/8"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
