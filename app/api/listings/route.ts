import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { createListingSchema } from "@/lib/marketplace";
import { check } from "@/lib/rate-limit";
import { allListingCategories, isListingCategoryGroup, listingCategoryFilterGroups } from "@/lib/marketplace";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const kindParam = url.searchParams.get("kind");
  const categoryParam = url.searchParams.get("category");
  const categoryGroupParam = url.searchParams.get("categoryGroup");
  const query = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const page = Math.max(1, Math.min(1000, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1));
  const kind = kindParam === "supply" || kindParam === "demand" ? kindParam : undefined;
  const category = allListingCategories.find((item) => item === categoryParam);
  const categoryGroup = categoryGroupParam && isListingCategoryGroup(categoryGroupParam) ? categoryGroupParam : undefined;
  const categories = category ? undefined : categoryGroup ? listingCategoryFilterGroups[categoryGroup] : undefined;
  const rows = await repos.listings.listPublic({ query: query || undefined, kind, category, categories, page, limit: 20 });
  const items = await Promise.all(rows.map(async (item) => {
    const [owner, commentCount] = await Promise.all([
      repos.users.findById(item.ownerId),
      repos.listingComments.countForListing(item.id),
    ]);
    return {
      ...item,
      commentCount,
      owner: owner && !owner.deletedAt ? { id: owner.id, username: owner.username, name: owner.name } : null,
    };
  }));
  return NextResponse.json(
    { items: items.filter((item) => item.owner), page, hasMore: rows.length === 20 },
    { headers: { "Cache-Control": "public, max-age=15, s-maxage=30, stale-while-revalidate=60" } },
  );
}

export async function POST(request: Request) {
  try {
    const session = await getAuth().api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "登录状态已失效，请重新登录" }, { status: 401 });

    const rate = await check({ bucket: "listing-create", subject: session.user.id, limit: 10, windowSec: 3600 });
    if (!rate.ok) return NextResponse.json({ error: "发布过于频繁，请稍后再试" }, { status: 429 });

    const parsed = createListingSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "请检查信息标题、描述、分类和价格" }, { status: 400 });

    const created = await repos.listings.create({ ...parsed.data, ownerId: session.user.id });
    return NextResponse.json({ listing: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/listings] failed:", error);
    return NextResponse.json({ error: "发布失败，服务器暂时无法完成请求，请稍后重试" }, { status: 500 });
  }
}
