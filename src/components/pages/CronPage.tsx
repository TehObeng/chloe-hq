import { RefreshCw, Plus, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CronStatsBar } from "@/components/console/cron/CronStatsBar";
import { CronTaskCard } from "@/components/console/cron/CronTaskCard";
import { CronTaskDialog } from "@/components/console/cron/CronTaskDialog";
import { ConfirmDialog } from "@/components/console/shared/ConfirmDialog";
import { EmptyState } from "@/components/console/shared/EmptyState";
import { ErrorState } from "@/components/console/shared/ErrorState";
import { LoadingState } from "@/components/console/shared/LoadingState";
import { PageScaffold } from "@/components/console/shared/PageScaffold";
import { useCronStore } from "@/store/console-stores/cron-store";

export function CronPage() {
  const { t } = useTranslation("console");
  const {
    tasks,
    isLoading,
    error,
    dialogOpen,
    editingTask,
    fetchTasks,
    addTask,
    updateTask,
    removeTask,
    runTask,
    openDialog,
    closeDialog,
    initEventListeners,
  } = useCronStore();

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [runTarget, setRunTarget] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
    const unsub = initEventListeners();
    return unsub;
  }, [fetchTasks, initEventListeners]);

  const handleToggle = (id: string, enabled: boolean) => {
    updateTask(id, { enabled } as Partial<import("@/gateway/adapter-types").CronTaskInput>);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTarget) {
      await removeTask(deleteTarget);
      setDeleteTarget(null);
    }
  };

  const handleRunConfirm = async () => {
    if (runTarget) {
      await runTask(runTarget);
      setRunTarget(null);
      await fetchTasks();
    }
  };

  const enabledCount = tasks.filter((task) => task.enabled).length;
  const runningCount = tasks.filter((task) => Boolean(task.state.runningAtMs)).length;

  if (isLoading && tasks.length === 0) {
    return (
      <PageScaffold
        eyebrow="Automation control"
        title={t("cron.title")}
        description={t("cron.description")}
        actions={[
          { label: t("common:actions.create"), icon: Plus, onClick: () => openDialog(), variant: "primary" },
          { label: t("common:actions.refresh"), icon: RefreshCw, onClick: fetchTasks, disabled: isLoading },
        ]}
      >
        <LoadingState />
      </PageScaffold>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <PageScaffold
        eyebrow="Automation control"
        title={t("cron.title")}
        description={t("cron.description")}
        actions={[
          { label: t("common:actions.create"), icon: Plus, onClick: () => openDialog(), variant: "primary" },
          { label: t("common:actions.refresh"), icon: RefreshCw, onClick: fetchTasks, disabled: isLoading },
        ]}
      >
        <ErrorState message={error} onRetry={fetchTasks} />
      </PageScaffold>
    );
  }

  const sortedTasks = [...tasks].sort((a, b) => {
    const aNext = a.state.nextRunAtMs ?? Infinity;
    const bNext = b.state.nextRunAtMs ?? Infinity;
    return aNext - bNext;
  });

  return (
    <PageScaffold
      eyebrow="Automation control"
      title={t("cron.title")}
      description={t("cron.description")}
      stats={[
        { label: "Tasks", value: String(tasks.length) },
        { label: "Enabled", value: String(enabledCount) },
        { label: "Running now", value: String(runningCount) },
      ]}
      actions={[
        { label: t("common:actions.create"), icon: Plus, onClick: () => openDialog(), variant: "primary" },
        { label: t("common:actions.refresh"), icon: RefreshCw, onClick: fetchTasks, disabled: isLoading },
      ]}
    >
      <CronStatsBar tasks={tasks} />

      {tasks.length === 0 ? (
        <EmptyState
          icon={Clock}
          title={t("cron.empty.title")}
          action={{ label: t("cron.empty.createFirst"), onClick: () => openDialog() }}
        />
      ) : (
        <div className="space-y-3">
          {sortedTasks.map((task) => (
            <CronTaskCard
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onRun={setRunTarget}
              onEdit={openDialog}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <CronTaskDialog
        open={dialogOpen}
        editingTask={editingTask}
        onSave={addTask}
        onUpdate={updateTask}
        onClose={closeDialog}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title={t("cron.delete.title")}
        description={t("cron.delete.description")}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        variant="danger"
      />

      <ConfirmDialog
        open={runTarget !== null}
        title={t("cron.run.title")}
        description={t("cron.run.description")}
        onConfirm={handleRunConfirm}
        onCancel={() => setRunTarget(null)}
      />
    </PageScaffold>
  );
}
