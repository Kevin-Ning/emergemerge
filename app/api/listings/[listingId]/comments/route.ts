import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { createListingCommentSchema } from "@/lib/marketplace";
import { check } from "@/lib/rate-limit";

type Context = { params: Promise<{ listingId: string }> };

export async function GET(_request: Request, context: Context) {
  const { listingId } = await context.params;
  const listing = await repos.listings.findPublicById(listingId);
  if (!listing) return NextResponse.json({ error: "信息不存在或已关闭" }, { status: 404 });

  const [rows, commentCount] = await Promise.all([
    repos.listingComments.listByListing(listingId, 100),
    repos.listingComments.countForListing(listingId),
  ]);
  const comments = await Promise.all(rows.map(async (comment) => {
    const author = await repos.users.findById(comment.userId);
    return {
      ...comment,
      author: author && !author.deletedAt
        ? { id: author.id, name: author.name, username: author.username }
        : null,
    };
  }));

  return NextResponse.json({ comments: comments.reverse(), commentCount });
}

export async function POST(request: Request, context: Context) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "请先登录后再发表评论" }, { status: 401 });

  const { listingId } = await context.params;
  const listing = await repos.listings.findPublicById(listingId);
  if (!listing) return NextResponse.json({ error: "信息不存在或已关闭，暂时无法评论" }, { status: 404 });

  const rate = await check({ bucket: "listing-comment", subject: session.user.id, limit: 12, windowSec: 3600 });
  if (!rate.ok) return NextResponse.json({ error: "评论过于频繁，请稍后再试" }, { status: 429 });

  const parsed = createListingCommentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "请输入有效评论" }, { status: 400 });
  }

  const [comment, author] = await Promise.all([
    repos.listingComments.create({
      listingId,
      userId: session.user.id,
      body: parsed.data.body,
    }),
    repos.users.findById(session.user.id),
  ]);

  return NextResponse.json({
    comment: {
      ...comment,
      author: author && !author.deletedAt
        ? { id: author.id, name: author.name, username: author.username }
        : null,
    },
  }, { status: 201 });
}
