"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, MessageCircle, Search, Send, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type MessageItem = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
};

type ConversationItem = {
  id: string;
  contextTitle: string | null;
  updatedAt: string;
  otherUser: { id: string; name: string | null; username?: string | null; image: string | null } | null;
  lastMessage: MessageItem | null;
  unreadCount: number;
};

async function readJson<T>(response: Response): Promise<T> {
  const payload = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(payload.error ?? "请求失败，请稍后重试");
  return payload;
}

export function MessagesClient() {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draft, setDraft] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewFilter, setViewFilter] = useState<"all" | "unread">("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const startedFromListing = useRef(false);
  const refreshing = useRef(false);
  const messagesRef = useRef<MessageItem[]>([]);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const loadConversations = useCallback(async () => {
    const response = await fetch("/api/messages", { cache: "no-store" });
    const payload = await readJson<{ conversations: ConversationItem[] }>(response);
    setConversations(payload.conversations);
  }, []);

  const openConversation = useCallback(async (conversationId: string) => {
    setSelectedId(conversationId);
    setMessages([]);
    setError("");
    try {
      const response = await fetch(`/api/messages/${conversationId}`, { cache: "no-store" });
      const payload = await readJson<{ messages: MessageItem[] }>(response);
      setMessages(payload.messages);
      await fetch(`/api/messages/${conversationId}`, { method: "PATCH" });
      setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, unreadCount: 0 } : item));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "无法加载会话");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/messages", { cache: "no-store" })
      .then((response) => readJson<{ conversations: ConversationItem[] }>(response))
      .then((payload) => { if (active) setConversations(payload.conversations); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "无法加载消息"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const refresh = async () => {
      if (document.visibilityState !== "visible" || refreshing.current) return;
      refreshing.current = true;
      try {
        // The conversation list already contains each conversation's latest message.
        // Only fetch the full message history when that preview has actually changed.
        const response = await fetch("/api/messages", { cache: "no-store" });
        const payload = await readJson<{ conversations: ConversationItem[] }>(response);
        setConversations(payload.conversations);

        if (selectedId) {
          const selectedConversation = payload.conversations.find((item) => item.id === selectedId);
          const remoteLatest = selectedConversation?.lastMessage;
          const localMessages = messagesRef.current;
          const localLatest = localMessages[localMessages.length - 1];

          if (remoteLatest && remoteLatest.id !== localLatest?.id) {
            const messageResponse = await fetch(`/api/messages/${selectedId}`, { cache: "no-store" });
            const messagePayload = await readJson<{ messages: MessageItem[] }>(messageResponse);
            const known = new Set(messagesRef.current.map((item) => item.id));
            const incoming = messagePayload.messages.filter((item) => !known.has(item.id));

            if (incoming.length > 0) {
              setMessages((current) => {
                const merged = new Map<string, MessageItem>();
                for (const item of current) merged.set(item.id, item);
                for (const item of incoming) merged.set(item.id, item);
                return Array.from(merged.values()).sort((a, b) =>
                  new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                  || a.id.localeCompare(b.id)
                );
              });

              const otherUserId = selectedConversation?.otherUser?.id;
              if (otherUserId && incoming.some((item) => item.senderId === otherUserId)) {
                await fetch(`/api/messages/${selectedId}`, { method: "PATCH" });
                setConversations((current) => current.map((item) =>
                  item.id === selectedId ? { ...item, unreadCount: 0 } : item
                ));
              }
            }
          }
        }
      } catch {
        // A transient refresh failure should not interrupt reading or composing.
      } finally {
        refreshing.current = false;
      }
    };

    const timer = window.setInterval(() => void refresh(), 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [selectedId]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [selectedId, messages.length]);



  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId || !draft.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/messages/${selectedId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      const payload = await readJson<{ message: MessageItem }>(response);
      setMessages((current) => [...current, payload.message]);
      setDraft("");
      await loadConversations();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "消息发送失败");
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (startedFromListing.current) return;
    const params = new URLSearchParams(window.location.search);
    const username = params.get("username");
    const listingId = params.get("listingId");
    if (!username) return;
    startedFromListing.current = true;
    fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientUsername: username, ...(listingId ? { listingId } : {}) }),
    })
      .then((response) => readJson<{ conversationId: string }>(response))
      .then(async (payload) => { await loadConversations(); await openConversation(payload.conversationId); })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "无法发起会话"));
  }, [loadConversations, openConversation]);

  const selected = conversations.find((item) => item.id === selectedId);
  const unreadTotal = conversations.reduce((total, item) => total + item.unreadCount, 0);
  const filteredConversations = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    return conversations.filter((item) => {
      if (viewFilter === "unread" && item.unreadCount === 0) return false;
      if (!needle) return true;
      const haystack = [item.otherUser?.name, item.otherUser?.username, item.contextTitle, item.lastMessage?.body].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(needle);
    });
  }, [conversations, searchTerm, viewFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:py-9">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">EMERGEMERGE / INBOX</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight">站内消息</h1>
            <p className="text-xs text-muted-foreground">围绕供需信息沟通规格、报价和交付条件。</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <span className="text-xs text-muted-foreground">未读消息</span>
          <span className="text-base font-semibold tabular-nums">{unreadTotal}</span>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}

      <div className="grid h-[min(78vh,860px)] min-h-[620px] overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-[340px_minmax(0,1fr)]">
        <aside className={`min-w-0 border-r bg-muted/10 ${selectedId ? "hidden md:block" : "block"}`}>
          <div className="border-b p-4">
            <div className="flex items-center justify-between">
              <div><h2 className="font-semibold">会话列表</h2><p className="mt-1 text-[11px] text-muted-foreground">双击会话进入聊天</p></div>
              <span className="text-xs text-muted-foreground">{conversations.length} 个会话</span>
            </div>
            <p className="mt-3 mb-2 text-xs font-medium text-muted-foreground">搜索已有会话</p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="搜索联系人、供需信息或消息" aria-label="搜索已有会话" className="pl-9" />
            </div>
            <div className="mt-3 flex gap-1 rounded-xl bg-muted p-1">
              <button type="button" onClick={() => setViewFilter("all")} className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition ${viewFilter === "all" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}>全部</button>
              <button type="button" onClick={() => setViewFilter("unread")} className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition ${viewFilter === "unread" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}>未读{unreadTotal > 0 ? ` · ${unreadTotal}` : ""}</button>
            </div>
          </div>

          <div className="max-h-[590px] overflow-y-auto">
            {loading ? <p className="p-5 text-sm text-muted-foreground">正在加载会话…</p> : filteredConversations.length === 0 ? (
              <div className="p-7 text-center">
                <MessageCircle className="mx-auto h-9 w-9 text-muted-foreground/50" />
                <p className="mt-3 text-sm font-medium">{conversations.length === 0 ? "还没有会话" : "没有匹配的会话"}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{conversations.length === 0 ? "从供需信息详情页联系发布者后，会话会显示在这里。" : "试试其他关键词，或切换到全部会话。"}</p>
              </div>
            ) : filteredConversations.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(event) => {
                  setHighlightedId(item.id);
                  if (event.detail === 0) void openConversation(item.id);
                }}
                onDoubleClick={() => void openConversation(item.id)}
                onTouchEnd={() => void openConversation(item.id)}
                aria-label={`双击打开与${item.otherUser?.name || item.otherUser?.username || "用户"}的会话`}
                className={`w-full border-b px-4 py-4 text-left transition hover:bg-muted/60 ${highlightedId === item.id || selectedId === item.id ? "bg-muted" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted"><UserRound className="h-5 w-5 text-muted-foreground" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{item.otherUser?.name || "用户"}</span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">{new Date(item.updatedAt).toLocaleDateString()}</span>
                    </span>
                    {item.otherUser?.username && <span className="mt-0.5 block text-[11px] text-muted-foreground">@{item.otherUser.username}</span>}
                    {item.contextTitle && <span className="mt-1 block truncate text-xs font-medium text-primary">{item.contextTitle}</span>}
                    <span className="mt-1 block truncate text-xs text-muted-foreground">{item.lastMessage?.body || "会话已建立，发送第一条消息吧"}</span>
                  </span>
                  {item.unreadCount > 0 && <span className="mt-0.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">{item.unreadCount}</span>}
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className={`min-w-0 min-h-0 flex-col ${selectedId ? "flex" : "hidden md:flex"}`}>
          {selected ? (
            <>
              <div className="flex items-center gap-3 border-b px-4 py-3.5 sm:px-6">
                <Button type="button" size="icon" variant="ghost" className="md:hidden" aria-label="返回会话列表" onClick={() => setSelectedId(null)}><ArrowLeft className="h-4 w-4" /></Button>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted"><UserRound className="h-5 w-5 text-muted-foreground" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{selected.otherUser?.name || "用户"}</p>
                  <p className="truncate text-xs text-muted-foreground">{selected.otherUser?.username ? `@${selected.otherUser.username}` : "站内联系人"}</p>
                </div>
                {selected.contextTitle && <span className="hidden max-w-[40%] truncate rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground sm:block">{selected.contextTitle}</span>}
              </div>
              <div ref={messagesContainerRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-background/60 p-4 sm:p-6">
                {messages.length === 0 ? (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                    <MessageCircle className="h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-3 text-sm font-medium">会话已建立</p>
                    <p className="mt-1 text-xs text-muted-foreground">可以先说明你的需求、规格或报价条件。</p>
                  </div>
                ) : messages.map((message) => {
                  const mine = message.senderId !== selected.otherUser?.id;
                  return (
                    <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted"}`}>
                        <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        <p className={`mt-1 text-[10px] ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{new Date(message.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={sendMessage} className="flex items-end gap-2 border-t bg-card p-3 sm:p-4">
                <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="输入消息，沟通规格、数量和交付条件…" maxLength={4000} aria-label="输入消息" className="h-11" />
                <Button type="submit" disabled={!draft.trim() || sending} className="h-11 shrink-0"><Send className="mr-2 h-4 w-4" />发送</Button>
              </form>
              <p className="border-t bg-muted/20 px-4 py-2 text-[11px] leading-5 text-muted-foreground sm:px-6">站内消息仅用于交易前沟通。双方确认交易条款后，通过 Eravon 创建独立托管订单；Emergemerge 不经手货款。</p>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted"><MessageCircle className="h-8 w-8 text-muted-foreground/50" /></div>
              <h2 className="mt-4 font-semibold">选择一个会话</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">在左侧搜索并筛选已有会话，双击即可进入聊天。新的会话可从供需信息详情页发起。</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
