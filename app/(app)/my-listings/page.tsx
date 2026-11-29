import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { ArrowUpRight, ExternalLink } from "lucide-react";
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
    <div className="mx-auto max-w-5xl px-4 py-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground">YOUR LISTINGS</p><h1 className="mt-2 text-3xl font-bold tracking-tight">我的供需信息</h1><p className="mt-2 text-sm text-muted-foreground">管理已发布的信息，继续跟进感兴趣的交易线索。</p></div>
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
          {items.map((item) => {
            let productHref: string | null = null;
            try { const url = item.productUrl ? new URL(item.productUrl) : null; productHref = url && (url.protocol === "https:" || url.protocol === "http:") ? url.href : null; } catch { productHref = null; }
            return (
              <article key={item.id} className="rounded-2xl border bg-card p-5 transition hover:border-primary/30 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={item.kind === "supply" ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-300" : "rounded-full bg-blue-500/10 px-2.5 py-1 text-blue-700 dark:text-blue-300"}>{item.kind === "supply" ? "供应" : "需求"}</span>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{item.category}</span>
                  <span className={item.status === "active" ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-300" : "rounded-full bg-muted px-2.5 py-1 text-muted-foreground"}>{item.status === "active" ? "展示中" : "已关闭"}</span>
                  {productHref && <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">已附商品链接</span>}
                </div>
                <Link href={`/listings/${item.id}`} className="mt-3 block text-lg font-semibold hover:text-primary">{item.title}</Link>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
                {productHref && <a href={productHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"><ExternalLink className="h-3.5 w-3.5" />查看商品参考链接<ArrowUpRight className="h-3 w-3" /></a>}
                <div className="mt-4 border-t pt-4"><ListingActions listingId={item.id} status={item.status} /></div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
