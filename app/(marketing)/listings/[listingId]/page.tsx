import Link from "next/link";
import { notFound } from "next/navigation";
import { repos } from "@/db/repo/d1";
import { FavoriteButton } from "../favorite-button";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ listingId: string }> };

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

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/listings" className="text-sm text-muted-foreground hover:underline">← 返回供需市场</Link>
      <article className="mt-5 rounded-2xl border p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={item.kind === "supply" ? "rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700" : "rounded-full bg-blue-500/10 px-3 py-1 font-medium text-blue-700"}>{item.kind === "supply" ? "供应信息" : "需求信息"}</span>
          <span className="rounded-full bg-muted px-3 py-1">{item.category}</span>
          {item.location && <span className="text-muted-foreground">{item.location}</span>}
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">{item.title}</h1>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span>发布者：{owner.name || owner.username || "用户"}{owner.username ? ` · @${owner.username}` : ""}</span>
          <span>发布时间：{item.createdAt.toLocaleDateString()}</span>
        </div>
        <div className="mt-7 rounded-xl bg-muted/40 p-4 sm:p-5">
          <p className="text-sm font-medium text-muted-foreground">交易条件</p>
          <p className="mt-2 text-lg font-semibold">{item.priceType === "quote" ? "欢迎询价" : item.priceType === "negotiable" ? "价格可议" : `${item.priceAmount ?? ""} ${item.currency}`}</p>
          {item.quantity && <p className="mt-1 text-sm text-muted-foreground">数量：{item.quantity}{item.unit ?? ""}</p>}
        </div>
        <section className="mt-8">
          <h2 className="text-lg font-semibold">详细说明</h2>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">{item.description}</p>
        </section>
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
          {owner.username && <Button asChild><Link href={contactHref}>联系发布者</Link></Button>}
          <FavoriteButton listingId={item.id} />
        </div>
        <p className="mt-5 text-xs leading-5 text-muted-foreground">请先通过站内消息确认商品、价格、数量、交付和验收条件。双方达成一致后，再通过 Eravon 创建独立托管订单；emergemerge 不经手货款，也不替代 Galeed 争议裁决。</p>
      </article>
    </div>
  );
}
