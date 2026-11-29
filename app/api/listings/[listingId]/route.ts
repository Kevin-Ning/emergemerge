import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { createListingSchema, updateListingStatusSchema } from "@/lib/marketplace";
import { check } from "@/lib/rate-limit";

type Context = { params: Promise<{ listingId: string }> };

export async function GET(_request: Request, context: Context) {
  const { listingId } = await context.params;
  const item = await repos.listings.findPublicById(listingId);
  if (!item) return NextResponse.json({ error: "未找到该信息" }, { status: 404 });
  const owner = await repos.users.findById(item.ownerId);
  if (!owner || owner.deletedAt) return NextResponse.json({ error: "未找到该信息" }, { status: 404 });
  return NextResponse.json({
    listing: { ...item, owner: { id: owner.id, username: owner.username, name: owner.name } },
  });
}

export async function PATCH(request: Request, context: Context) {
  try {
    const session = await getAuth().api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "登录状态已失效，请重新登录" }, { status: 401 });
    const { listingId } = await context.params;
    const rate = await check({ bucket: "listing-update", subject: session.user.id, limit: 30, windowSec: 3600 });
    if (!rate.ok) return NextResponse.json({ error: "操作过于频繁，请稍后再试" }, { status: 429 });

    const body: unknown = await request.json().catch(() => null);
    const status = updateListingStatusSchema.safeParse(body);
    const full = createListingSchema.safeParse(body);
    if (!status.success && !full.success) return NextResponse.json({ error: "提交的信息格式不正确" }, { status: 400 });

    const updated = status.success
      ? await repos.listings.updateOwned(listingId, session.user.id, { status: status.data.status })
      : full.success
        ? await repos.listings.updateOwned(listingId, session.user.id, full.data)
        : null;
    if (!updated) return NextResponse.json({ error: "信息不存在或无权修改" }, { status: 404 });
    return NextResponse.json({ listing: updated });
  } catch (error) {
    console.error("[PATCH /api/listings/:listingId] failed:", error);
    return NextResponse.json({ error: "保存失败，服务器暂时无法完成请求，请稍后重试" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const session = await getAuth().api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "登录状态已失效，请重新登录" }, { status: 401 });
    const { listingId } = await context.params;
    const rate = await check({ bucket: "listing-delete", subject: session.user.id, limit: 20, windowSec: 3600 });
    if (!rate.ok) return NextResponse.json({ error: "操作过于频繁，请稍后再试" }, { status: 429 });
    const deleted = await repos.listings.deleteOwned(listingId, session.user.id);
    if (!deleted) return NextResponse.json({ error: "信息不存在或无权删除" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[DELETE /api/listings/:listingId] failed:", error);
    return NextResponse.json({ error: "删除失败，服务器暂时无法完成请求，请稍后重试" }, { status: 500 });
  }
}
