"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { listingCategories } from "@/lib/marketplace";
import { FavoriteButton } from "./favorite-button";
import { Button } from "@/components/ui/button";

async function readJson<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
      ? payload.error : "请求失败";
    throw new Error(message);
  }
  return payload as T;
}

type ListingItem = {
  id: string;
  kind: "supply" | "demand";
  title: string;
  description: string;
  category: string;
  location: string | null;
  quantity: string | null;
  unit: string | null;
  priceType: string;
  priceAmount: string | null;
  currency: string;
  createdAt: string;
  owner: { id: string; username: string | null; name: string | null } | null;
};

export function ListingsClient() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<ListingItem[]>([]);
  const [kind, setKind] = useState(searchParams.get("kind") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(nextPage = 1) {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(nextPage) });
    if (kind) params.set("kind", kind);
    if (category) params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    try {
      const response = await fetch(`/api/listings?${params.toString()}`, { cache: "no-store" });
      const payload = await response.json() as { items?: ListingItem[]; hasMore?: boolean; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "信息加载失败");
      setItems((current) => nextPage === 1 ? payload.items ?? [] : [...current, ...(payload.items ?? [])]);
      setHasMore(Boolean(payload.hasMore));
      setPage(nextPage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "信息加载失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: "1" });
    const initialKind = searchParams.get("kind");
    const initialCategory = searchParams.get("category");
    const initialQuery = searchParams.get("q");
    if (initialKind === "supply" || initialKind === "demand") params.set("kind", initialKind);
    if (initialCategory) params.set("category", initialCategory);
    if (initialQuery) params.set("q", initialQuery.slice(0, 100));

    fetch(`/api/listings?${params.toString()}`, { cache: "no-store" })
      .then((response) => readJson<{ items: ListingItem[]; hasMore: boolean }>(response))
      .then((payload) => {
        if (!active) return;
        setItems(payload.items);
        setHasMore(payload.hasMore);
        setPage(1);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "信息加载失败");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [searchParams]);

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    void load(1);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">EMERGEMERGE MARKETPLACE</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">供需市场</h1>
          <p className="mt-2 text-muted-foreground">发现供给与需求，直接联系发布者沟通细节。</p>
        </div>
        <Button asChild><Link href="/publish">发布供给 / 需求</Link></Button>
      </div>

      <form onSubmit={applyFilters} className="mt-7 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[1fr_180px_180px_auto]">
        <input value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} placeholder="搜索标题、描述或关键词" className="h-10 rounded-md border bg-background px-3 text-sm" />
        <select value={kind} onChange={(event) => setKind(event.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
          <option value="">全部信息</option>
          <option value="supply">供应信息</option>
          <option value="demand">需求信息</option>
        </select>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
          <option value="">全部分类</option>
          {listingCategories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <Button type="submit" disabled={loading}>搜索</Button>
      </form>

      {error && <p role="alert" className="mt-5 rounded-lg border border-destructive/30 p-3 text-sm text-destructive">{error}</p>}
      {loading && items.length === 0 ? <p className="py-16 text-center text-sm text-muted-foreground">正在加载供需信息…</p> : null}
      {!loading && items.length === 0 && !error ? (
        <div className="mt-8 rounded-2xl border border-dashed p-12 text-center">
          <h2 className="font-semibold">还没有匹配的信息</h2>
          <p className="mt-2 text-sm text-muted-foreground">可以调整筛选条件，或发布第一条供给 / 需求。</p>
          <Button asChild className="mt-5"><Link href="/publish">发布信息</Link></Button>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <article key={item.id} className="flex flex-col rounded-2xl border p-5 transition-colors hover:border-primary/40">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={item.kind === "supply" ? "rounded-full bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-700" : "rounded-full bg-blue-500/10 px-2.5 py-1 font-medium text-blue-700"}>
                {item.kind === "supply" ? "供应" : "需求"}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1">{item.category}</span>
              {item.location && <span className="text-muted-foreground">{item.location}</span>}
            </div>
            <Link href={`/listings/${item.id}`} className="mt-4 text-lg font-semibold hover:underline">{item.title}</Link>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.description}</p>
            <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
              <span className="font-semibold">{item.priceType === "quote" ? "欢迎询价" : item.priceType === "negotiable" ? "价格可议" : `${item.priceAmount ?? ""} ${item.currency}`}</span>
              <span className="text-muted-foreground">{item.quantity ? `数量：${item.quantity}${item.unit ?? ""}` : ""}</span>
            </div>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <span className="text-xs text-muted-foreground">发布者：{item.owner?.name || item.owner?.username || "用户"} {item.owner?.username ? `· @${item.owner.username}` : ""}</span>
              <div className="flex items-center gap-2">
                <FavoriteButton listingId={item.id} />
                <Button asChild size="sm"><Link href={`/listings/${item.id}`}>查看详情</Link></Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {hasMore && <div className="py-8 text-center"><Button variant="outline" disabled={loading} onClick={() => void load(page + 1)}>加载更多</Button></div>}
      {loading && items.length > 0 && <p className="py-4 text-center text-xs text-muted-foreground">正在加载…</p>}
    </div>
  );
}
