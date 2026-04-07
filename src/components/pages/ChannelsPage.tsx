import { RefreshCw, Inbox } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AvailableChannelGrid } from "@/components/console/channels/AvailableChannelGrid";
import { ChannelCard } from "@/components/console/channels/ChannelCard";
import { ChannelConfigDialog } from "@/components/console/channels/ChannelConfigDialog";
import { ChannelStatsBar } from "@/components/console/channels/ChannelStatsBar";
import { ConfirmDialog } from "@/components/console/shared/ConfirmDialog";
import { EmptyState } from "@/components/console/shared/EmptyState";
import { ErrorState } from "@/components/console/shared/ErrorState";
import { LoadingState } from "@/components/console/shared/LoadingState";
import { PageScaffold } from "@/components/console/shared/PageScaffold";
import type { ChannelInfo, ChannelType } from "@/gateway/adapter-types";
import { useChannelsStore } from "@/store/console-stores/channels-store";

export function ChannelsPage() {
  const { t } = useTranslation("console");
  const {
    channels,
    isLoading,
    error,
    fetchChannels,
    logoutChannel,
    configDialogOpen,
    configDialogChannelType,
    openConfigDialog,
    closeConfigDialog,
  } = useChannelsStore();

  const [logoutTarget, setLogoutTarget] = useState<ChannelInfo | null>(null);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  const handleLogoutConfirm = async () => {
    if (logoutTarget) {
      await logoutChannel(logoutTarget.type, logoutTarget.accountId);
      setLogoutTarget(null);
    }
  };

  const connectedCount = channels.filter((channel) => channel.status === "connected").length;
  const errorCount = channels.filter((channel) => channel.status === "error").length;

  if (isLoading && channels.length === 0) {
    return (
      <PageScaffold
        eyebrow="Channel fleet"
        title={t("channels.title")}
        description={t("channels.description")}
        actions={[{ label: t("common:actions.refresh"), icon: RefreshCw, onClick: fetchChannels, disabled: isLoading }]}
      >
        <LoadingState />
      </PageScaffold>
    );
  }

  if (error && channels.length === 0) {
    return (
      <PageScaffold
        eyebrow="Channel fleet"
        title={t("channels.title")}
        description={t("channels.description")}
        actions={[{ label: t("common:actions.refresh"), icon: RefreshCw, onClick: fetchChannels, disabled: isLoading }]}
      >
        <ErrorState message={error} onRetry={fetchChannels} />
      </PageScaffold>
    );
  }

  return (
    <PageScaffold
      eyebrow="Channel fleet"
      title={t("channels.title")}
      description={t("channels.description")}
      stats={[
        { label: "Connected", value: String(connectedCount) },
        { label: "Needs attention", value: String(errorCount) },
        { label: "Accounts", value: String(channels.length) },
      ]}
      actions={[{ label: t("common:actions.refresh"), icon: RefreshCw, onClick: fetchChannels, disabled: isLoading }]}
    >
      <ChannelStatsBar channels={channels} />

      {channels.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={t("channels.empty.title")}
          description={t("channels.empty.description")}
        />
      ) : (
        <div className="space-y-3">
          {channels.map((ch) => (
            <ChannelCard
              key={ch.id}
              channel={ch}
              onLogout={setLogoutTarget}
              onDetail={(c) => openConfigDialog(c.type, c)}
            />
          ))}
        </div>
      )}

      <AvailableChannelGrid
        channels={channels}
        onSelect={(type: ChannelType) => openConfigDialog(type)}
      />

      <ChannelConfigDialog
        open={configDialogOpen}
        channelType={configDialogChannelType}
        onClose={closeConfigDialog}
      />

      <ConfirmDialog
        open={logoutTarget !== null}
        title={t("channels.logout.title")}
        description={t("channels.logout.description", { name: logoutTarget?.name ?? "" })}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutTarget(null)}
        variant="danger"
      />
    </PageScaffold>
  );
}
