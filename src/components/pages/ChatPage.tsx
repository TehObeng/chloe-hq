import {
  ArrowDown,
  Bot,
  Command,
  Download,
  Eye,
  EyeOff,
  File,
  FileText,
  Loader2,
  MessageSquareMore,
  MessageSquarePlus,
  Paperclip,
  Send,
  Square,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import TextareaAutosize from "react-textarea-autosize";
import { AgentSelector } from "@/components/chat/AgentSelector";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { getSlashCommands } from "@/lib/chat-slash-commands";
import { useChatDockStore } from "@/store/console-stores/chat-dock-store";
import { useOfficeStore } from "@/store/office-store";

function extractStreamingText(streamingMessage: Record<string, unknown> | null): string {
  if (!streamingMessage) return "";
  const content = streamingMessage.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return (content as Array<{ type?: string; text?: string }>)
      .filter((block) => block.type === "text" && block.text)
      .map((block) => block.text!)
      .join("\n");
  }
  return "";
}

function formatSessionName(key: string): string {
  const parts = key.split(":");
  if (parts.length >= 3 && parts[0] === "agent") {
    const suffix = parts.slice(2).join(":");
    if (suffix === "main") return parts[1];
    return suffix.length > 22 ? suffix.slice(0, 22) + "…" : suffix;
  }
  return key.length > 22 ? key.slice(0, 22) + "…" : key;
}

function inferAgentIdFromSessionKey(sessionKey: string): string | null {
  const match = /^agent:([^:]+):/u.exec(sessionKey);
  return match?.[1] ?? null;
}

function resolveAgentDisplayName(
  agentId: string | null,
  agents: ReturnType<typeof useOfficeStore.getState>["agents"],
): string | null {
  if (!agentId) return null;
  return agents.get(agentId)?.name?.trim() || agentId;
}

function formatSessionTitle(
  sessionKey: string,
  targetAgentId: string | null,
  agents: ReturnType<typeof useOfficeStore.getState>["agents"],
): string {
  const agentId = targetAgentId ?? inferAgentIdFromSessionKey(sessionKey);
  const agentName = resolveAgentDisplayName(agentId, agents);
  if (sessionKey === `agent:${agentId}:main` && agentName) {
    return agentName;
  }
  return formatSessionName(sessionKey);
}

function formatRelativeTime(ts: number, t: (key: string, options?: Record<string, unknown>) => string): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return t("sessionSwitcher.relativeNow");
  if (mins < 60) return t("sessionSwitcher.relativeMinutes", { count: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t("sessionSwitcher.relativeHours", { count: hours });
  const days = Math.floor(hours / 24);
  return t("sessionSwitcher.relativeDays", { count: days });
}

export function ChatPage() {
  const { t } = useTranslation(["chat", "common"]);
  const slashCommands = useMemo(() => getSlashCommands(), []);
  const messages = useChatDockStore((s) => s.messages);
  const sessions = useChatDockStore((s) => s.sessions);
  const isStreaming = useChatDockStore((s) => s.isStreaming);
  const streamingMessage = useChatDockStore((s) => s.streamingMessage);
  const isHistoryLoading = useChatDockStore((s) => s.isHistoryLoading);
  const error = useChatDockStore((s) => s.error);
  const clearError = useChatDockStore((s) => s.clearError);
  const loadSessions = useChatDockStore((s) => s.loadSessions);
  const sendMessage = useChatDockStore((s) => s.sendMessage);
  const abort = useChatDockStore((s) => s.abort);
  const currentSessionKey = useChatDockStore((s) => s.currentSessionKey);
  const switchSession = useChatDockStore((s) => s.switchSession);
  const newSession = useChatDockStore((s) => s.newSession);
  const draft = useChatDockStore((s) => s.draft);
  const setDraft = useChatDockStore((s) => s.setDraft);
  const attachments = useChatDockStore((s) => s.attachments);
  const addAttachment = useChatDockStore((s) => s.addAttachment);
  const removeAttachment = useChatDockStore((s) => s.removeAttachment);
  const clearAttachments = useChatDockStore((s) => s.clearAttachments);
  const focusMode = useChatDockStore((s) => s.focusMode);
  const setFocusMode = useChatDockStore((s) => s.setFocusMode);
  const pinnedMessageIds = useChatDockStore((s) => s.pinnedMessageIds);
  const togglePinMessage = useChatDockStore((s) => s.togglePinMessage);
  const exportCurrentSession = useChatDockStore((s) => s.exportCurrentSession);
  const targetAgentId = useChatDockStore((s) => s.targetAgentId);

  const agents = useOfficeStore((s) => s.agents);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const streamingText = extractStreamingText(streamingMessage);
  const canSend = (draft.trim().length > 0 || attachments.length > 0) && !isStreaming;

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText, autoScroll]);

  const pinnedMessages = useMemo(
    () => messages.filter((message) => pinnedMessageIds.includes(message.id)),
    [messages, pinnedMessageIds],
  );
  const currentSessionTitle = formatSessionTitle(currentSessionKey, targetAgentId, agents);
  const currentAgentName = resolveAgentDisplayName(targetAgentId, agents) ?? "Chloe";

  const slashMenuItems = useMemo(() => {
    const trimmed = draft.trimStart();
    if (!trimmed.startsWith("/")) {
      return [];
    }
    const withoutSlash = trimmed.slice(1);
    const [commandName = "", ...rest] = withoutSlash.split(/\s+/u);
    const active = slashCommands.find((command) => command.name === commandName);
    const argsFilter = rest.join(" ").trim().toLowerCase();
    if (active?.argOptions && rest.length > 0) {
      return active.argOptions
        .filter((option) => option.toLowerCase().startsWith(argsFilter))
        .map((option) => ({
          key: `${active.name}:${option}`,
          label: `/${active.name} ${option}`,
          description: active.description,
          value: `/${active.name} ${option}`,
        }));
    }
    return slashCommands.filter((command) => command.name.startsWith(commandName.toLowerCase())).map(
      (command) => ({
        key: command.name,
        label: `/${command.name}${command.args ? ` ${command.args}` : ""}`,
        description: command.description,
        value: `/${command.name}${command.args ? " " : ""}`,
      }),
    );
  }, [draft, slashCommands]);

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0)),
    [sessions],
  );

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setAutoScroll(scrollHeight - scrollTop - clientHeight < 40);
  }, []);

  const scrollToBottom = useCallback(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    setAutoScroll(true);
  }, []);

  const handleSend = useCallback(() => {
    if ((!draft.trim() && attachments.length === 0) || isStreaming) return;
    void sendMessage(draft, attachments);
  }, [attachments, draft, isStreaming, sendMessage]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey && !isComposing) {
        event.preventDefault();
        handleSend();
      }
    },
    [handleSend, isComposing],
  );

  const handleAttachmentChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? []);
      for (const file of files) {
        const dataUrl = await readFileAsDataUrl(file);
        addAttachment({
          id: `${file.name}-${file.lastModified}`,
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          dataUrl,
        });
      }
      event.target.value = "";
    },
    [addAttachment],
  );

  const handleSelectSlashMenuItem = useCallback(
    (value: string) => {
      setDraft(value);
    },
    [setDraft],
  );

  const handleScrollToPinned = useCallback((messageId: string) => {
    messageRefs.current[messageId]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  return (
    <div className="relative flex h-[calc(100vh-3rem)] min-h-0 overflow-hidden rounded-[32px] border border-white/45 bg-[linear-gradient(180deg,rgba(255,252,247,0.82),rgba(255,248,243,0.72))] shadow-[0_24px_80px_rgba(15,23,42,0.12)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(17,24,39,0.82),rgba(2,6,23,0.84))]">
      <div className="pointer-events-none absolute inset-0 opacity-80">
        <div className="absolute left-[8%] top-[10%] h-64 w-64 rounded-full bg-fuchsia-300/14 blur-3xl dark:bg-fuchsia-500/10" />
        <div className="absolute bottom-[12%] right-[8%] h-72 w-72 rounded-full bg-sky-300/12 blur-3xl dark:bg-sky-500/10" />
      </div>
      <div
        className={`relative z-10 flex min-h-0 w-full ${
          focusMode ? "justify-center" : ""
        }`}
      >
        {!focusMode && (
          <aside className="flex w-[292px] shrink-0 flex-col border-r border-white/45 bg-white/48 backdrop-blur-xl dark:border-white/8 dark:bg-white/4">
            <div className="px-4 pb-3 pt-4">
              <div className="rounded-[26px] border border-white/45 bg-[linear-gradient(145deg,rgba(255,255,255,0.72),rgba(252,244,255,0.58))] p-4 shadow-sm dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                  <Command className="h-3.5 w-3.5 text-fuchsia-500" />
                  Command room
                </div>
                <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">Sessions and live threads</div>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Stay anchored, switch context fast, and keep the room feeling like part of Chloe HQ instead of a detached chat tool.
                </p>
              </div>

              <div className="mt-3">
              <button
                type="button"
                onClick={() => newSession()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[20px] border border-slate-900 bg-slate-900 px-3 py-3 text-[13px] font-medium text-white shadow-[0_16px_30px_rgba(15,23,42,0.18)] transition-colors hover:bg-slate-800 dark:border-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>{t("page.newSessionPrimary")}</span>
              </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-4 pb-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {t("page.sessionHistory")}
              </span>
              <span className="text-[11px] tabular-nums text-gray-300 dark:text-gray-600">{sortedSessions.length}</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
              {sortedSessions.length === 0 ? (
                <div className="px-3 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
                  {t("page.sessionEmpty")}
                </div>
              ) : (
                <div className="space-y-2">
                  {sortedSessions.map((session) => {
                    const isActive = session.key === currentSessionKey;
                    const meta = t("page.sessionMeta", {
                      time: formatRelativeTime(session.lastActiveAt ?? Date.now(), t),
                      detail: t("sessionSwitcher.messageCount", {
                        count: session.messageCount ?? 0,
                      }),
                    });
                    return (
                      <button
                        key={session.key}
                        type="button"
                        onClick={() => switchSession(session.key)}
                        className={`w-full rounded-[22px] border px-3 py-3 text-left transition-colors ${
                          isActive
                            ? "border-slate-900 bg-slate-900 text-white shadow-[0_12px_24px_rgba(15,23,42,0.18)] dark:border-white dark:bg-white dark:text-slate-950"
                            : "border-white/50 bg-white/58 text-gray-600 hover:bg-white/78 dark:border-white/8 dark:bg-white/5 dark:text-gray-400 dark:hover:bg-white/8"
                        }`}
                      >
                        <div className="truncate text-[13px] font-medium">
                          {session.label ? formatSessionName(session.label) : formatSessionName(session.key)}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500">
                          {meta}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}

        <section className={`flex min-h-0 min-w-0 flex-1 flex-col ${focusMode ? "mx-auto max-w-5xl" : ""}`}>
          <div className="border-b border-white/45 px-6 py-4 dark:border-white/8">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 overflow-hidden">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                  <Bot className="h-3.5 w-3.5 text-fuchsia-500" />
                  Chloe HQ command room
                </div>
                <h2 className="mt-2 truncate text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {currentSessionTitle}
                </h2>
                <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                  Direct line to {currentAgentName}. Sessions stay framed like part of HQ, with pinned notes and fast context switching.
                </p>
              </div>
              <div className="flex items-center gap-1">
                {pinnedMessages.length > 0 && (
                  <div className="mr-2 hidden items-center gap-1.5 md:flex">
                    {pinnedMessages.slice(0, 3).map((message) => (
                      <button
                        key={`pin-${message.id}`}
                        type="button"
                        onClick={() => handleScrollToPinned(message.id)}
                        className="max-w-[132px] truncate rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-700 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
                      >
                        {message.content.slice(0, 30)}…
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => exportCurrentSession()}
                  className="rounded-2xl p-2.5 text-gray-400 transition-colors hover:bg-white/75 hover:text-gray-700 dark:hover:bg-white/8 dark:hover:text-gray-300"
                  title={t("page.export")}
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFocusMode(!focusMode)}
                  className="rounded-2xl p-2.5 text-gray-400 transition-colors hover:bg-white/75 hover:text-gray-700 dark:hover:bg-white/8 dark:hover:text-gray-300"
                  title={focusMode ? t("page.focusOff") : t("page.focusOn")}
                >
                  {focusMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="rounded-[24px] border border-white/45 bg-white/60 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-white/8 dark:bg-white/5 dark:text-slate-300">
                <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">Session posture</div>
                <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">{messages.length > 0 ? `${messages.length} messages in frame` : "Fresh session, ready for direction"}</div>
              </div>
              <div className="rounded-[24px] border border-white/45 bg-white/60 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-white/8 dark:bg-white/5 dark:text-slate-300">
                <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">Pinned notes</div>
                <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">{pinnedMessages.length}</div>
              </div>
              <div className="rounded-[24px] border border-white/45 bg-white/60 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-white/8 dark:bg-white/5 dark:text-slate-300">
                <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">Mode</div>
                <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">{focusMode ? "Focus" : "Collaborative"}</div>
              </div>
            </div>
          </div>

          <div className="relative min-h-0 flex-1 bg-transparent">
            {isHistoryLoading && (
              <div className="px-6 py-3 text-sm text-gray-400 dark:text-gray-500">
                <div className="mx-auto flex max-w-[52rem] items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t("chatDialog.loadingHistory")}</span>
                </div>
              </div>
            )}

            <div ref={scrollRef} onScroll={handleScroll} className="h-full overflow-y-auto">
              <div className="mx-auto flex min-h-full w-full max-w-[56rem] flex-col px-6 py-6">
                {messages.length === 0 && !isStreaming && !isHistoryLoading ? (
                  <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-xl rounded-[32px] border border-white/45 bg-white/62 p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] dark:border-white/8 dark:bg-white/5">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                        <MessageSquareMore className="h-5 w-5" />
                      </div>
                      <p className="mt-5 text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {t("page.emptyTitle")}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {t("page.emptyDescription")}
                      </p>
                      <div className="mt-5 grid gap-2 text-left text-sm md:grid-cols-3">
                        <div className="rounded-[20px] border border-white/45 bg-white/70 px-4 py-3 dark:border-white/8 dark:bg-white/5">
                          <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">1</div>
                          <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">Pick an agent</div>
                        </div>
                        <div className="rounded-[20px] border border-white/45 bg-white/70 px-4 py-3 dark:border-white/8 dark:bg-white/5">
                          <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">2</div>
                          <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">State the goal</div>
                        </div>
                        <div className="rounded-[20px] border border-white/45 bg-white/70 px-4 py-3 dark:border-white/8 dark:bg-white/5">
                          <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">3</div>
                          <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">Use slash commands for control</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        ref={(node) => {
                          messageRefs.current[message.id] = node;
                        }}
                      >
                        <MessageBubble
                          message={message}
                          isPinned={pinnedMessageIds.includes(message.id)}
                          onTogglePin={togglePinMessage}
                        />
                      </div>
                    ))}
                    {isStreaming && streamingText && (
                      <MessageBubble
                        message={{
                          id: "__streaming__",
                          role: "assistant",
                          content: streamingText,
                          timestamp: Date.now(),
                          isStreaming: true,
                          authorAgentId: targetAgentId,
                        }}
                      />
                    )}
                    {isStreaming && !streamingText && (
                      <div className="mb-5 flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>{t("dock.thinkingStatus")}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {!autoScroll && (
              <button
                type="button"
                onClick={scrollToBottom}
                title={t("page.scrollToLatest")}
              className="absolute bottom-4 left-1/2 flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/92 px-4 text-xs font-medium text-gray-500 shadow-md ring-1 ring-gray-200/80 transition-colors hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-gray-700"
              >
                <ArrowDown className="h-3 w-3" />
                <span>{t("page.scrollToLatest")}</span>
              </button>
            )}
          </div>

          {error && (
            <div className="flex items-center justify-between bg-red-50 px-6 py-2 text-sm text-red-600 dark:bg-red-950/20 dark:text-red-400">
              <span className="truncate">{error}</span>
              <button type="button" onClick={clearError} className="ml-3 text-xs font-medium hover:underline">
                {t("common:actions.dismiss")}
              </button>
            </div>
          )}

          <div className="px-4 pb-5 pt-3">
            <div className="mx-auto max-w-[56rem]">
              {attachments.length > 0 && (
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
                    >
                      {attachment.mimeType.startsWith("image/") && attachment.dataUrl ? (
                        <img
                          src={attachment.dataUrl}
                          alt={attachment.name ?? attachment.mimeType}
                          className="h-16 w-16 object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 flex-col items-center justify-center gap-1 px-1 text-center">
                          {attachment.mimeType.startsWith("text/") ? (
                            <FileText className="h-6 w-6 text-blue-400" />
                          ) : (
                            <File className="h-6 w-6 text-gray-400" />
                          )}
                          <span className="line-clamp-2 text-[9px] leading-tight text-gray-500 dark:text-gray-400">
                            {attachment.name ?? attachment.mimeType}
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAttachment(attachment.id ?? "")}
                        className="absolute right-0.5 top-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
                        title={t("page.removeAttachment")}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={clearAttachments}
                    className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {t("page.clearAttachments")}
                  </button>
                </div>
              )}

              <div className="relative rounded-[30px] border border-white/50 bg-white/82 shadow-[0_18px_40px_rgba(15,23,42,0.08)] transition-[border-color,box-shadow] focus-within:border-gray-300 focus-within:shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_12px_30px_rgba(0,0,0,0.08)] dark:border-white/8 dark:bg-slate-950/82 dark:focus-within:border-gray-600">
                {slashMenuItems.length > 0 && (
                  <div className="absolute bottom-full left-0 right-0 mb-2 rounded-[22px] border border-white/50 bg-white/92 p-1.5 shadow-lg dark:border-white/8 dark:bg-slate-950/92">
                    {slashMenuItems.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleSelectSlashMenuItem(item.value)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                          {item.label}
                        </span>
                        <span className="text-xs text-gray-400">{item.description}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="border-b border-slate-200/70 px-4 pb-2 pt-3 dark:border-white/8">
                  <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">
                    <span>Message Chloe HQ</span>
                    <span>{attachments.length > 0 ? `${attachments.length} attachment${attachments.length > 1 ? "s" : ""}` : "No attachments"}</span>
                  </div>
                </div>

                <div className="flex items-end gap-2 px-4 py-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleAttachmentChange}
                    className="hidden"
                    title={t("page.addAttachment")}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mb-0.5 rounded-2xl p-2 text-gray-400 transition-colors hover:bg-gray-200/60 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                    title={t("page.addAttachment")}
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>

                  <TextareaAutosize
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onCompositionStart={() => setIsComposing(true)}
                    onCompositionEnd={() => setIsComposing(false)}
                    maxRows={8}
                    placeholder={t("dock.placeholder")}
                    className="min-h-[2.5rem] flex-1 resize-none bg-transparent py-2 text-sm leading-6 outline-none placeholder:text-gray-400 dark:text-gray-100 dark:placeholder:text-gray-500"
                  />

                  {isStreaming ? (
                    <button
                      type="button"
                      onClick={() => void abort()}
                      className="mb-0.5 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500 text-white transition-colors hover:bg-red-600"
                      title={t("common:actions.stop")}
                    >
                      <Square className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={!canSend}
                      title={t("common:actions.send")}
                      className={`mb-0.5 inline-flex h-10 w-10 items-center justify-center rounded-2xl transition-colors ${
                        canSend
                          ? "bg-gray-900 text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                          : "text-gray-300 dark:text-gray-600"
                      }`}
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center px-3 pb-3 pt-0.5">
                  <AgentSelector className="shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
