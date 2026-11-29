"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, Plus, Send, UserRound } from "lucide-react";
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
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [recipientUsername, setRecipientUsername] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const startedFromListing = useRef(false);

  const loadConversations = useCallback(async () => {
    const response = await fetch("/api/messages", { cache: "no-store" });
    const payload = await readJson<{ conversations: ConversationItem[] }>(response);
    setConversations(payload.conversations);
  }, []);

  const openConversation = useCallback(async (conversationId: string) => {
    setSelectedId(conversationId);
    setError("");
    try {
      const response = await fetch(`/api/messages/${conversationId}`, { cache: "no-store" });
      const payload = await readJson<{ messages: MessageItem[] }>(response);
      setMessages(payload.messages);
      await fetch(`/api/messages/${conversationId}`, { method: "PATCH" });
      setConversations((current) => current.map((item) =>
        item.id === conversationId ? { ...item, unreadCount: 0 } : item
      ));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "无法加载会话");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/messages", { cache: "no-store" })
      .then((response) => readJson<{ conversations: ConversationItem[] }>(response))
      .then((payload) => {
        if (active) setConversations(payload.conversations);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "无法加载消息");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  // Lightweight near-real-time refresh until a push transport is configured.
  useEffect(() => {
    const refresh = async () => {
      try {
        const response = await fetch("/api/messages", { cache: "no-store" });
        const payload = await readJson<{ conversations: ConversationItem[] }>(response);
        setConversations(payload.conversations);
        if (selectedId) {
          const messageResponse = await fetch(`/api/messages/${selectedId}`, { cache: "no-store" });
          const messagePayload = await readJson<{ messages: MessageItem[] }>(messageResponse);
          setMessages((current) => {
            const known = new Set(current.map((item) => item.id));
            const incoming = messagePayload.messages.filter((item) => !known.has(item.id));
            return incoming.length ? [...current, ...incoming] : current;
          });
          await fetch(`/api/messages/${selectedId}`, { method: "PATCH" });
        }
      } catch {
        // A transient refresh failure should not interrupt composing or reading.
      }
    };
    const timer = window.setInterval(refresh, 5000);
    return () => window.clearInterval(timer);
  }, [selectedId]);

  async function startConversation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientUsername }),
      });
      const payload = await readJson<{ conversationId: string }>(response);
      setRecipientUsername("");
      await loadConversations();
      await openConversation(payload.conversationId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "无法创建会话");
    }
  }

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
      .then(async (payload) => {
        await loadConversations();
        await openConversation(payload.conversationId);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "无法发起会话"));
  }, [loadConversations, openConversation]);

  const selected = conversations.find((item) => item.id === selectedId);

  return (
    <div className="mx-auto flex max-w-6xl flex-col px-4 py-8">
      <div className="mb-6">
        <p className="text-sm font-medium text-muted-foreground">EMERGEMERGE</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">站内消息</h1>
        <p className="mt-2 text-muted-foreground">与交易对象沟通需求、报价和交付条件。实际付款与托管请通过 Eravon 完成。</p>
      </div>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}
      <div className="grid min-h-[620px] overflow-hidden rounded-2xl border md:grid-cols-[320px_1fr]">
        <aside className="border-b bg-muted/20 md:border-b-0 md:border-r">
          <div className="border-b p-4">
            <h2 className="font-semibold">会话</h2>
            <form onSubmit={startConversation} className="mt-3 flex gap-2">
              <Input required value={recipientUsername} onChange={(event) => setRecipientUsername(event.target.value)} placeholder="对方用户名" aria-label="对方用户名" />
              <Button type="submit" size="icon" aria-label="新建会话"><Plus className="h-4 w-4" /></Button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">也可以从供需信息详情页直接联系发布者。</p>
          </div>
          <div className="max-h-[520px] overflow-y-auto">
            {loading ? <p className="p-5 text-sm text-muted-foreground">正在加载……</p> : conversations.length === 0 ? (
              <div className="p-6 text-center">
                <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">还没有会话</p>
                <p className="mt-1 text-xs text-muted-foreground">输入对方用户名，开始第一次沟通。</p>
              </div>
            ) : conversations.map((item) => (
              <button key={item.id} type="button" onClick={() => openConversation(item.id)} className={`w-full border-b p-4 text-left transition-colors hover:bg-muted/60 ${selectedId === item.id ? "bg-muted" : ""}`}>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted"><UserRound className="h-5 w-5 text-muted-foreground" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.otherUser?.name || "用户"}</span>
                    <span className="mt-1 block truncate text-xs text-muted-foreground">{item.lastMessage?.body || "开始一段新对话"}</span>
                  </span>
                  {item.unreadCount > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{item.unreadCount}</span>}
                </div>
              </button>
            ))}
          </div>
        </aside>
        <section className="flex min-h-[560px] flex-col">
          {selected ? (
            <>
              <div className="border-b p-4">
                <p className="font-semibold">{selected.otherUser?.name || "用户"}</p>
                <p className="text-xs text-muted-foreground">{selected.contextTitle || "站内私信"}</p>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto bg-background p-4">
                {messages.length === 0 ? <p className="py-12 text-center text-sm text-muted-foreground">会话已建立，发送第一条消息吧。</p> : messages.map((message) => (
                  <div key={message.id} className={`flex ${message.senderId === selected.otherUser?.id ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.senderId === selected.otherUser?.id ? "bg-muted" : "bg-primary text-primary-foreground"}`}>
                      <p className="whitespace-pre-wrap break-words">{message.body}</p>
                      <p className={`mt-1 text-[10px] ${message.senderId === selected.otherUser?.id ? "text-muted-foreground" : "text-primary-foreground/70"}`}>{new Date(message.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={sendMessage} className="flex gap-2 border-t p-4">
                <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="输入消息……" maxLength={4000} aria-label="输入消息" />
                <Button type="submit" disabled={!draft.trim() || sending}><Send className="mr-2 h-4 w-4" />发送</Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground/50" />
              <h2 className="mt-4 font-semibold">选择一个会话</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">从左侧打开已有会话，或输入对方用户名发起沟通。</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
