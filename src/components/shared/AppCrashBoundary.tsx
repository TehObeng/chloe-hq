import { AlertTriangle, RefreshCw } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface AppCrashBoundaryProps {
  children: ReactNode;
}

interface AppCrashBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class AppCrashBoundary extends Component<AppCrashBoundaryProps, AppCrashBoundaryState> {
  state: AppCrashBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: unknown): AppCrashBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : "Unknown application error",
    };
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo): void {
    console.error("[Chloe HQ] App crash boundary caught an error", error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(244,114,182,0.16),transparent_45%),linear-gradient(180deg,#fff9fb,#f8fafc)] px-6 text-slate-900 dark:bg-[radial-gradient(circle_at_top,rgba(192,132,252,0.18),transparent_42%),linear-gradient(180deg,#020617,#111827)] dark:text-slate-100">
        <div className="w-full max-w-lg rounded-[32px] border border-white/50 bg-white/82 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/84">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-500">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Chloe HQ hit a crash</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            The app caught an unexpected error instead of freezing. You can retry the UI state or do a clean reload.
          </p>
          {this.state.errorMessage && (
            <div className="mt-4 rounded-2xl border border-rose-500/15 bg-rose-500/8 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
              {this.state.errorMessage}
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-100 dark:hover:bg-white/8"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
            >
              <RefreshCw className="h-4 w-4" />
              Reload app
            </button>
          </div>
        </div>
      </div>
    );
  }
}
