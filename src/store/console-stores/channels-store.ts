import { create } from "zustand";
import { getAdapter, waitForAdapter } from "@/gateway/adapter-provider";
import type { ChannelInfo, ChannelType } from "@/gateway/adapter-types";

export type QrState = "idle" | "loading" | "qr" | "scanning" | "success" | "error" | "cancel";

type ChannelConfigValues = Record<string, string>;

interface ChannelsStoreState {
  channels: ChannelInfo[];
  isLoading: boolean;
  error: string | null;
  saveError: string | null;
  saveSuccess: string | null;
  isSaving: boolean;

  selectedChannel: ChannelInfo | null;
  selectedChannelValues: ChannelConfigValues;
  configDialogOpen: boolean;
  configDialogChannelType: ChannelType | null;
  qrState: QrState;
  qrDataUrl: string | null;
  qrError: string | null;

  fetchChannels: () => Promise<void>;
  logoutChannel: (channel: string, accountId?: string) => Promise<void>;
  openConfigDialog: (channelType: ChannelType, existingChannel?: ChannelInfo) => Promise<void>;
  closeConfigDialog: () => void;
  saveChannelConfig: (channelType: ChannelType, values: ChannelConfigValues) => Promise<boolean>;
  clearSaveFeedback: () => void;
  startQrPairing: () => Promise<void>;
  cancelQrPairing: () => void;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function pickStringFields(value: unknown): ChannelConfigValues {
  const record = asRecord(value);
  if (!record) return {};

  return Object.entries(record).reduce<ChannelConfigValues>((acc, [key, fieldValue]) => {
    if (typeof fieldValue === "string") {
      acc[key] = fieldValue;
    }
    return acc;
  }, {});
}

function readChannelConfig(config: Record<string, unknown>, channelType: ChannelType, accountId?: string): ChannelConfigValues {
  const channels = asRecord(config.channels);
  const channelEntry = channels ? channels[channelType] : undefined;
  const directValues = pickStringFields(channelEntry);
  if (Object.keys(directValues).length > 0) return directValues;

  if (accountId) {
    const keyedEntry = asRecord(channelEntry)?.[accountId];
    const keyedValues = pickStringFields(keyedEntry);
    if (Object.keys(keyedValues).length > 0) return keyedValues;
  }

  return {};
}

function writeChannelConfig(
  config: Record<string, unknown>,
  channelType: ChannelType,
  values: ChannelConfigValues,
  accountId?: string,
): Record<string, unknown> {
  const nextConfig = structuredClone(config);
  const channels = asRecord(nextConfig.channels) ?? {};
  const existingTypeEntry = asRecord(channels[channelType]);

  if (accountId && existingTypeEntry && Object.keys(pickStringFields(existingTypeEntry)).length === 0) {
    channels[channelType] = {
      ...existingTypeEntry,
      [accountId]: {
        ...pickStringFields(existingTypeEntry[accountId]),
        ...values,
      },
    };
  } else {
    channels[channelType] = {
      ...existingTypeEntry,
      ...values,
    };
  }

  nextConfig.channels = channels;
  return nextConfig;
}

export const useChannelsStore = create<ChannelsStoreState>((set, get) => ({
  channels: [],
  isLoading: false,
  error: null,
  saveError: null,
  saveSuccess: null,
  isSaving: false,

  selectedChannel: null,
  selectedChannelValues: {},
  configDialogOpen: false,
  configDialogChannelType: null,
  qrState: "idle",
  qrDataUrl: null,
  qrError: null,

  fetchChannels: async () => {
    set({ isLoading: true, error: null });
    try {
      await waitForAdapter();
      const channels = await getAdapter().channelsStatus();
      set({ channels, isLoading: false });
    } catch (err) {
      set({ error: String(err), isLoading: false });
    }
  },

  logoutChannel: async (channel, accountId) => {
    try {
      await getAdapter().channelsLogout(channel, accountId);
      await get().fetchChannels();
    } catch (err) {
      set({ error: String(err) });
    }
  },

  openConfigDialog: async (channelType, existingChannel) => {
    set({
      configDialogOpen: true,
      configDialogChannelType: channelType,
      selectedChannel: existingChannel ?? null,
      selectedChannelValues: {},
      saveError: null,
      saveSuccess: null,
      qrState: "idle",
      qrDataUrl: null,
      qrError: null,
    });

    try {
      const adapter = await waitForAdapter();
      const snapshot = await adapter.configGet();
      set({
        selectedChannelValues: readChannelConfig(snapshot.config, channelType, existingChannel?.accountId),
      });
    } catch (err) {
      set({ saveError: String(err) });
    }
  },

  closeConfigDialog: () => {
    set({
      configDialogOpen: false,
      configDialogChannelType: null,
      selectedChannel: null,
      selectedChannelValues: {},
      saveError: null,
      saveSuccess: null,
      isSaving: false,
      qrState: "idle",
      qrDataUrl: null,
      qrError: null,
    });
  },

  saveChannelConfig: async (channelType, values) => {
    set({ isSaving: true, saveError: null, saveSuccess: null });
    try {
      const adapter = await waitForAdapter();
      const snapshot = await adapter.configGet();
      const nextConfig = writeChannelConfig(
        snapshot.config,
        channelType,
        values,
        get().selectedChannel?.accountId,
      );
      const result = await adapter.configSet(JSON.stringify(nextConfig), snapshot.hash);
      if (!result.ok) {
        set({ isSaving: false, saveError: result.error ?? "Failed to save channel config." });
        return false;
      }

      set({
        isSaving: false,
        saveSuccess: "saved",
        selectedChannelValues: values,
      });
      await get().fetchChannels();
      return true;
    } catch (err) {
      set({ isSaving: false, saveError: String(err) });
      return false;
    }
  },

  clearSaveFeedback: () => {
    set({ saveError: null, saveSuccess: null });
  },

  startQrPairing: async () => {
    set({ qrState: "loading", qrError: null });
    try {
      const result = await getAdapter().webLoginStart(true);
      set({ qrState: "qr", qrDataUrl: result.qrDataUrl ?? null });

      set({ qrState: "scanning" });
      const waitResult = await getAdapter().webLoginWait();
      if (waitResult.connected) {
        set({ qrState: "success" });
        await get().fetchChannels();
      } else {
        set({ qrState: "error", qrError: waitResult.message });
      }
    } catch (err) {
      set({ qrState: "error", qrError: String(err) });
    }
  },

  cancelQrPairing: () => {
    set({ qrState: "idle", qrDataUrl: null, qrError: null });
  },
}));
