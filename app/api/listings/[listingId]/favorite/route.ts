import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { check } from "@/lib/rate-limit";

type Context = { params: Promise<{ listingId: string }> };

export async function POST(_request: Request, context: Context) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "请先登录后再收藏" }, { status: 401 });
  const { listingId } = await context.params;
  const item = await repos.listings.findPublicById(listingId);
  if (!item) return NextResponse.json({ error: "信息不存在或已关闭" }, { status: 404 });
  const rate = await check({ bucket: "listing-favorite", subject: session.user.id, limit: 60, windowSec: 3600 });
  if (!rate.ok) return NextResponse.json({ error: "操作过于频繁，请稍后再试" }, { status: 429 });
  const favorited = await repos.listings.toggleFavorite(session.user.id, listingId);
  return NextResponse.json({ favorited });
}
