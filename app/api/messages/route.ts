import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { createConversationSchema } from "@/lib/messages";
import { check } from "@/lib/rate-limit";

export async function GET() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversations = await repos.messages.listConversations(session.user.id);
  const items = await Promise.all(conversations.map(async (conversation) => {
    const otherUserId = conversation.participantAId === session.user.id
      ? conversation.participantBId
      : conversation.participantAId;
    const [otherUser, latestMessages, unreadCount] = await Promise.all([
      repos.users.findById(otherUserId),
      repos.messages.listMessages(conversation.id, 1),
      repos.messages.countUnread(conversation.id, session.user.id),
    ]);
    return {
      id: conversation.id,
      contextTitle: conversation.contextTitle,
      updatedAt: conversation.updatedAt,
      otherUser: otherUser && !otherUser.deletedAt
        ? { id: otherUser.id, name: otherUser.name, username: otherUser.username, image: otherUser.image }
        : null,
      lastMessage: latestMessages[0] ?? null,
      unreadCount,
    };
  }));
  return NextResponse.json({ conversations: items });
}

export async function POST(request: Request) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rate = await check({ bucket: "message-conversation", subject: session.user.id, limit: 10, windowSec: 3600 });
  if (!rate.ok) return NextResponse.json({ error: "操作过于频繁，请稍后再试" }, { status: 429 });

  const parsed = createConversationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "请输入有效的用户名" }, { status: 400 });

  const recipient = await repos.users.findByUsername(parsed.data.recipientUsername);
  if (!recipient || recipient.deletedAt) {
    return NextResponse.json({ error: "未找到该用户名对应的有效用户" }, { status: 404 });
  }
  if (recipient.id === session.user.id) {
    return NextResponse.json({ error: "不能给自己发送消息" }, { status: 400 });
  }

  let contextTitle: string | undefined;
  if (parsed.data.listingId) {
    const listing = await repos.listings.findPublicById(parsed.data.listingId);
    if (!listing) return NextResponse.json({ error: "关联的信息不存在或已关闭" }, { status: 404 });
    if (listing.ownerId !== recipient.id) {
      return NextResponse.json({ error: "用户名与信息发布者不一致" }, { status: 400 });
    }
    contextTitle = listing.title;
  }

  const conversation = await repos.messages.findOrCreateConversation(
    session.user.id,
    recipient.id,
    contextTitle,
  );
  return NextResponse.json({ conversationId: conversation.id }, { status: 201 });
}
