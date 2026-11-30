import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import { repos } from "@/db/repo/d1";
import { FavoriteButton } from "../favorite-button";
import { CommentsSection } from "./comments-section";
import { Button } from "@/components/ui/button";
import { formatListingCategory } from "@/lib/marketplace";

type Props = { params: Promise<{ listingId: string }> };

function safeExternalUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props) {
  const { listingId } = await params;
  const item = await repos.listings.findPublicById(listingId);
  return item ? { title: item.title, description: item.description.slice(0, 160) } : { title: "信息不存在" };
}

export default async function ListingDetailPage({ params }: Props) {
  const { listingId } = await params;
  const item = await repos.listings.findPublicById(listingId);
  if (!item) notFound();
  const owner = await repos.users.findById(item.ownerId);
  if (!owner || owner.deletedAt) notFound();
  const contactHref = owner.username
    ? `/messages?username=${encodeURIComponent(owner.username)}&listingId=${encodeURIComponent(item.id)}`
    : "/messages";
  const productHref = safeExternalUrl(item.productUrl);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <Link href="/listings" className="text-sm text-muted-foreground hover:text-foreground">← 返回供需市场</Link>
      <article className="mt-5 overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="border-b bg-muted/20 px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className={item.kind === "supply" ? "rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-300" : "rounded-full bg-blue-500/10 px-3 py-1 font-medium text-blue-700 dark:text-blue-300"}>{item.kind === "supply" ? "供应信息" : "采购需求"}</span>
            <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">{formatListingCategory(item.category)}</span>
            {item.location && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{item.location}</span>}
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{item.title}</h1>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span>发布者：{owner.name || owner.username || "用户"}{owner.username ? ` · @${owner.username}` : ""}</span>
            <span>发布时间：{item.createdAt.toLocaleDateString()}</span>
          </div>
        </div>

        <div className="grid gap-7 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <section>
              <h2 className="text-base font-semibold">详细说明</h2>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">{item.description}</p>
            </section>
            {productHref && (
              <section className="mt-7 rounded-xl border border-dashed bg-muted/20 p-4">
                <p className="text-sm font-semibold">商品参考链接</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">发布者提供的外部商品页面，仅供规格和型号参考。实际价格、库存及交易条件以双方沟通为准。</p>
                <a href={productHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg border bg-background px-3 py-2.5 text-sm font-medium text-primary hover:underline">
                  <ExternalLink className="h-4 w-4 shrink-0" /><span className="truncate">打开原商品页面</span><ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              </section>
            )}
          </div>

          <aside className="h-fit rounded-xl border bg-muted/20 p-4 sm:p-5">
            <p className="text-xs font-medium text-muted-foreground">交易条件</p>
            <p className="mt-2 text-xl font-semibold">{item.priceType === "quote" ? "欢迎询价" : item.priceType === "negotiable" ? "价格可议" : `${item.priceAmount ?? ""} ${item.currency}`}</p>
            <div className="mt-4 space-y-3 border-t pt-4 text-sm">
              {item.quantity && <div className="flex justify-between gap-2"><span className="text-muted-foreground">数量</span><span className="font-medium">{item.quantity}{item.unit ?? ""}</span></div>}
              {item.location && <div className="flex justify-between gap-2"><span className="text-muted-foreground">地区</span><span className="text-right font-medium">{item.location}</span></div>}
            </div>
            <div className="mt-5 grid gap-2">
              <Button asChild><Link href={contactHref}>联系发布者</Link></Button>
              <FavoriteButton listingId={item.id} />
            </div>
          </aside>
        </div>
      </article>
      <CommentsSection listingId={item.id} />
      <p className="mt-5 text-xs leading-5 text-muted-foreground">请先通过站内消息确认商品、价格、数量、交付和验收条件。双方达成一致后，再通过 Eravon 创建独立托管订单；Emergemerge 不经手货款，也不替代 Galeed 争议裁决。</p>
    </div>
  );
}
