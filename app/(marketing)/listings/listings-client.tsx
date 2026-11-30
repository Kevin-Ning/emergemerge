"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Clock3, LayoutGrid, List as ListIcon, MapPin, MessageCircle, MessageSquare, Package, Search, Tag } from "lucide-react";
import { formatListingCategory, getListingCategoryGroup, isListingCategoryGroup, listingCategoryGroups, listingCategoryGroupNames, type ListingCategoryGroup } from "@/lib/marketplace";
import { FavoriteButton } from "./favorite-button";
import { Button } from "@/components/ui/button";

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
  productUrl?: string | null;
  createdAt: string;
  commentCount?: number;
  owner: { id: string; username: string | null; name: string | null } | null;
};

type Filters = { kind?: string; category?: string; categoryGroup?: string; query?: string };

async function readJson<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string" ? payload.error : "请求失败";
    throw new Error(message);
  }
  return payload as T;
}

function priceLabel(item: ListingItem) {
  if (item.priceType === "quote") return "欢迎询价";
  if (item.priceType === "negotiable") return "价格可议";
  return [item.priceAmount, item.currency].filter(Boolean).join(" ");
}

function safeExternalUrl(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function ListingsClient() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<ListingItem[]>([]);
  const [kind, setKind] = useState(searchParams.get("kind") ?? "");
  const initialSelectedCategory = searchParams.get("category") ?? "";
  const initialGroupParam = searchParams.get("categoryGroup");
  const initialSelectedGroup: ListingCategoryGroup | "" = initialGroupParam && isListingCategoryGroup(initialGroupParam)
    ? initialGroupParam
    : getListingCategoryGroup(initialSelectedCategory) ?? "";
  const [categoryGroup, setCategoryGroup] = useState<ListingCategoryGroup | "">(initialSelectedGroup);
  const [category, setCategory] = useState(initialSelectedCategory);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "list">("card");

  async function load(nextPage = 1, overrides: Filters = {}) {
    const nextKind = overrides.kind !== undefined ? overrides.kind : kind;
    const nextCategory = overrides.category !== undefined ? overrides.category : category;
    const nextCategoryGroup = overrides.categoryGroup !== undefined ? overrides.categoryGroup : categoryGroup;
    const nextQuery = overrides.query !== undefined ? overrides.query : query;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(nextPage) });
    if (nextKind) params.set("kind", nextKind);
    if (nextCategory) params.set("category", nextCategory);
    else if (nextCategoryGroup) params.set("categoryGroup", nextCategoryGroup);
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    try {
      const payload = await readJson<{ items: ListingItem[]; hasMore: boolean }>(
        await fetch(`/api/listings?${params.toString()}`, { cache: "no-store" })
      );
      setItems((current) => nextPage === 1 ? payload.items : [...current, ...payload.items]);
      setHasMore(payload.hasMore);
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
    const initialCategoryGroup = searchParams.get("categoryGroup");
    const initialQuery = searchParams.get("q");
    if (initialKind === "supply" || initialKind === "demand") params.set("kind", initialKind);
    if (initialCategory) params.set("category", initialCategory);
    else if (initialCategoryGroup && isListingCategoryGroup(initialCategoryGroup)) params.set("categoryGroup", initialCategoryGroup);
    if (initialQuery) params.set("q", initialQuery.slice(0, 100));
    fetch(`/api/listings?${params.toString()}`, { cache: "no-store" })
      .then(readJson<{ items: ListingItem[]; hasMore: boolean }>)
      .then((payload) => {
        if (!active) return;
        setItems(payload.items);
        setHasMore(payload.hasMore);
        setPage(1);
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "信息加载失败"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [searchParams]);

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    void load(1);
  }

  const tabs = [
    { value: "", label: "全部信息" },
    { value: "demand", label: "采购需求" },
    { value: "supply", label: "供应信息" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">EMERGEMERGE / MARKETPLACE</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight">供需市场</h1>
            <p className="text-xs text-muted-foreground">发现商品、服务与合作机会。</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild size="sm" variant="outline"><Link href="/publish?kind=demand">发布需求</Link></Button>
          <Button asChild size="sm"><Link href="/publish?kind=supply">发布供应</Link></Button>
        </div>
      </div>

      <form onSubmit={applyFilters} className="mt-4 rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} maxLength={100} placeholder="搜索商品、服务、规格或关键词" aria-label="搜索供需信息" className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <Button type="submit" disabled={loading} className="h-10 px-5 text-sm"><Search className="mr-2 h-4 w-4" />搜索市场</Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" aria-label="信息类型筛选">
            {tabs.map((tab) => (
              <button key={tab.value || "all"} type="button" onClick={() => { setKind(tab.value); void load(1, { kind: tab.value }); }} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${kind === tab.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"}`}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Tag className="h-3.5 w-3.5" />
            <span>分类</span>
            <select
              aria-label="一级分类"
              value={categoryGroup}
              onChange={(event) => {
                const nextGroup = event.target.value as ListingCategoryGroup | "";
                setCategoryGroup(nextGroup);
                setCategory("");
                void load(1, { categoryGroup: nextGroup, category: "" });
              }}
              className="h-8 max-w-[150px] rounded-lg border border-input bg-background px-2 text-sm text-foreground"
            >
              <option value="">全部分类</option>
              {listingCategoryGroupNames.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select
              aria-label="二级分类"
              value={category}
              disabled={!categoryGroup}
              onChange={(event) => {
                const nextCategory = event.target.value;
                setCategory(nextCategory);
                void load(1, { category: nextCategory });
              }}
              className="h-8 max-w-[230px] rounded-lg border border-input bg-background px-2 text-sm text-foreground disabled:opacity-50"
            >
              <option value="">全部二级分类</option>
              {category && categoryGroup && !listingCategoryGroups[categoryGroup].includes(category as never) && (
                <option value={category}>历史分类：{category}</option>
              )}
              {categoryGroup && listingCategoryGroups[categoryGroup].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">{kind === "demand" ? "正在寻找的需求" : kind === "supply" ? "可供合作的资源" : "最新供需信息"}</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">信息由发布者提供，具体规格与交易条件请通过站内消息确认。</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border p-0.5" aria-label="展示方式">
            <button type="button" aria-label="卡片展示" aria-pressed={viewMode === "card"} onClick={() => setViewMode("card")} className={"inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition " + (viewMode === "card" ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
              <LayoutGrid className="h-3.5 w-3.5" />卡片
            </button>
            <button type="button" aria-label="列表展示" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")} className={"inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition " + (viewMode === "list" ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
              <ListIcon className="h-3.5 w-3.5" />列表
            </button>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">按发布时间排序</span>
        </div>
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {loading && items.length === 0 && <div className="mt-6 rounded-2xl border p-12 text-center text-sm text-muted-foreground">正在加载供需信息…</div>}
      {!loading && items.length === 0 && !error && (
        <div className="mt-6 rounded-2xl border border-dashed p-12 text-center">
          <Package className="mx-auto h-9 w-9 text-muted-foreground/60" />
          <h3 className="mt-3 font-semibold">暂时没有匹配的信息</h3>
          <p className="mt-1 text-sm text-muted-foreground">调整关键词或分类，也可以发布一条信息，开启新的供需连接。</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline"><Link href="/publish?kind=demand">发布需求</Link></Button>
            <Button asChild><Link href="/publish?kind=supply">发布供应</Link></Button>
          </div>
        </div>
      )}

      <div className={"mt-4 grid gap-3 " + (viewMode === "card" ? "lg:grid-cols-2" : "grid-cols-1")}>
        {items.map((item) => {
          const externalUrl = safeExternalUrl(item.productUrl);
          const contactHref = item.owner?.username ? "/messages?username=" + encodeURIComponent(item.owner.username) + "&listingId=" + encodeURIComponent(item.id) : null;
          return (
            <article key={item.id} className={"group flex min-w-0 border bg-card transition hover:border-primary/40 hover:shadow-sm " + (viewMode === "card" ? "flex-col rounded-2xl p-5 sm:p-6" : "flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:gap-5")}>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={item.kind === "supply" ? "rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300" : "rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300"}>
                    {item.kind === "supply" ? "供应" : "需求"}
                  </span>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{formatListingCategory(item.category)}</span>
                  {item.location && <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{item.location}</span>}
                </div>
                <Link href={"/listings/" + item.id} className={(viewMode === "card" ? "mt-3 text-lg leading-7" : "mt-2 text-base leading-6") + " block font-semibold group-hover:text-primary"}>{item.title}</Link>
                <p className={(viewMode === "card" ? "mt-2 line-clamp-3" : "mt-1 line-clamp-2") + " whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground"}>{item.description}</p>
                {externalUrl && (
                  <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex w-fit max-w-full items-center gap-1.5 rounded-lg border bg-muted/30 px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-muted">
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" /><span className="truncate">查看参考商品链接</span>
                  </a>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                  <span className="font-semibold">{priceLabel(item)}</span>
                  {item.quantity && <span className="text-muted-foreground">数量：{item.quantity}{item.unit ?? ""}</span>}
                </div>
              </div>
              <div className={"flex flex-wrap items-center justify-between gap-3 " + (viewMode === "card" ? "mt-4 border-t pt-4" : "border-t pt-3 sm:mt-0 sm:w-auto sm:shrink-0 sm:flex-col sm:items-end sm:border-0 sm:pt-0")}>
                <div className={viewMode === "list" ? "min-w-0 sm:text-right" : "min-w-0"}>
                  <p className="truncate text-sm font-medium">{item.owner?.name || item.owner?.username || "用户"}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="h-3 w-3" />{new Date(item.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <FavoriteButton listingId={item.id} />
                  <Link href={"/listings/" + item.id + "#comments"} className="inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground" aria-label={"查看评论，" + (item.commentCount ?? 0) + " 条"}>
                    <MessageSquare className="h-3.5 w-3.5" />评论 {item.commentCount ?? 0}
                  </Link>
                  <Button asChild size="sm" variant="outline"><Link href={"/listings/" + item.id}>详情</Link></Button>
                  {contactHref && <Button asChild size="sm"><Link href={contactHref}><MessageCircle className="mr-1.5 h-3.5 w-3.5" />联系</Link></Button>}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore && <div className="py-8 text-center"><Button variant="outline" disabled={loading} onClick={() => void load(page + 1)}>加载更多</Button></div>}
      {loading && items.length > 0 && <p className="py-4 text-center text-xs text-muted-foreground">正在加载…</p>}
    </div>
  );
}
