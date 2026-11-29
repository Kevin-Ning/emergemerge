import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { log } from "@/lib/logger";

export async function POST(req: Request) {
  const session = await getAuth().api.getSession({ headers: req.headers });
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const user = await repos.users.findById(session.user.id);
  const entitlements = await repos.entitlements.list(session.user.id);
  const activeSub = await repos.billing.findActiveSubscription(session.user.id);

  const payload = {
    exportedAt: new Date().toISOString(),
    user,
    entitlements,
    subscription: activeSub,
  };

  const exportName = `emergemerge-account-export-${Date.now()}.json`;
  log.info("account_export_downloaded", { userId: session.user.id });

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
