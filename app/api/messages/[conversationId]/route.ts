import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { sendMessageSchema } from "@/lib/messages";
import { check } from "@/lib/rate-limit";

type RouteContext = { params: Promise<{ conversationId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId } = await context.params;
  const conversation = await repos.messages.findConversationForUser(conversationId, session.user.id);
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const messages = await repos.messages.listMessages(conversationId, 200);
  return NextResponse.json({ messages: messages.reverse() });
}

export async function POST(request: Request, context: RouteContext) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId } = await context.params;
  const conversation = await repos.messages.findConversationForUser(conversationId, session.user.id);
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const rate = await check({ bucket: "message-send", subject: session.user.id, limit: 30, windowSec: 60 });
  if (!rate.ok) return NextResponse.json({ error: "发送过于频繁，请稍后再试" }, { status: 429 });

  const parsed = sendMessageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "消息不能为空，且不能超过 4000 个字符" }, { status: 400 });

  const message = await repos.messages.createMessage({
    conversationId,
    senderId: session.user.id,
    body: parsed.data.body,
  });
  return NextResponse.json({ message }, { status: 201 });
}

export async function PATCH(_request: Request, context: RouteContext) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId } = await context.params;
  const conversation = await repos.messages.findConversationForUser(conversationId, session.user.id);
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await repos.messages.markRead(conversationId, session.user.id);
  return NextResponse.json({ ok: true });
}
