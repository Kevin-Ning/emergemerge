import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { Button } from "@/components/ui/button";
import { ListingActions } from "./listing-actions";

export const metadata = { title: "我的供需信息" };

export default async function MyListingsPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const items = await repos.listings.listByOwner(session.user.id);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold text-muted-foreground">YOUR LISTINGS</p><h1 className="mt-1 text-3xl font-bold">我的供需信息</h1></div>
        <Button asChild><Link href="/publish">发布新信息</Link></Button>
      </div>
      {items.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">你还没有发布信息</h2>
          <p className="mt-2 text-sm text-muted-foreground">发布第一条供给或需求，让合适的交易对象找到你。</p>
          <Button asChild className="mt-5"><Link href="/publish">发布信息</Link></Button>
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-2xl border p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-muted px-2.5 py-1">{item.kind === "supply" ? "供应" : "需求"}</span>
                <span className="rounded-full bg-muted px-2.5 py-1">{item.category}</span>
                <span className={item.status === "active" ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-700" : "rounded-full bg-muted px-2.5 py-1 text-muted-foreground"}>{item.status === "active" ? "展示中" : "已关闭"}</span>
              </div>
              <Link href={`/listings/${item.id}`} className="mt-3 block text-lg font-semibold hover:underline">{item.title}</Link>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <div className="mt-4 border-t pt-4"><ListingActions listingId={item.id} status={item.status} /></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
