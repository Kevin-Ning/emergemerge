"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Link2, ShieldCheck } from "lucide-react";
import { getListingCategoryGroup, listingCategories, listingCategoryGroups, listingCategoryGroupNames, type ListingCategoryGroup } from "@/lib/marketplace";
import { Button } from "@/components/ui/button";
import { readApiResponse } from "@/lib/client-api";

type Initial = {
  id: string;
  kind: string;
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
};

function getLinkHost(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.hostname : "";
  } catch {
    return "";
  }
}

export function ListingForm({ initial, defaultKind }: { initial?: Initial; defaultKind?: "supply" | "demand" }) {
  const router = useRouter();
  const [kind, setKind] = useState(initial?.kind ?? defaultKind ?? "supply");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const savedCategory = initial?.category ?? "";
  const initialCategory = savedCategory || listingCategoryGroups["实体商品"][0];
  const [categoryGroup, setCategoryGroup] = useState<ListingCategoryGroup>(getListingCategoryGroup(initialCategory) ?? "其他");
  const [category, setCategory] = useState<string>(initialCategory);
  const [location, setLocation] = useState(initial?.location ?? "");
  const [quantity, setQuantity] = useState(initial?.quantity ?? "");
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [priceType, setPriceType] = useState(initial?.priceType ?? "quote");
  const [priceAmount, setPriceAmount] = useState(initial?.priceAmount ?? "");
  const [currency, setCurrency] = useState(initial?.currency ?? "USD");
  const [productUrl, setProductUrl] = useState(initial?.productUrl ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [successHref, setSuccessHref] = useState("");
  const submitting = useRef(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || submitting.current || successMessage) return;
    setError("");
    if (productUrl.trim() && !getLinkHost(productUrl.trim())) {
      setError("请输入完整的商品网页链接，例如 https://www.amazon.com/...");
      return;
    }
    submitting.current = true;
    setBusy(true);
    let completed = false;
    try {
      const response = await fetch(initial ? `/api/listings/${initial.id}` : "/api/listings", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind, title, description, category, location, quantity, unit, priceType, priceAmount, currency,
          productUrl: kind === "demand" ? productUrl.trim() : "",
        }),
      });
      const payload = await readApiResponse<{ listing?: { id: string } }>(response, "保存失败，请检查信息");
      if (!payload.listing?.id) {
        throw new Error("服务器未返回信息编号，请到“我的供需信息”确认是否保存成功。");
      }
      setSuccessMessage(initial ? "修改保存成功。" : "发布成功！你的信息已成功发布。");
      setSuccessHref(initial ? "/my-listings" : `/listings/${payload.listing.id}`);
      completed = true;
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "保存失败，请稍后重试");
    } finally {
      setBusy(false);
      if (!completed) submitting.current = false;
    }
  }

  const fieldClass = "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
  const labelClass = "mb-2 block text-sm font-medium";

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-4">
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">01 / LISTING TYPE</p>
          <h2 className="mt-1 text-lg font-semibold">你想发布什么信息？</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => { setKind("demand"); }} className={`rounded-xl border p-4 text-left transition ${kind === "demand" ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "hover:border-primary/40"}`}>
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold">我在寻找</span>
              {kind === "demand" && <CheckCircle2 className="h-5 w-5 text-primary" />}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">发布采购需求、寻找商品或服务</span>
          </button>
          <button type="button" onClick={() => { setKind("supply"); setProductUrl(""); }} className={`rounded-xl border p-4 text-left transition ${kind === "supply" ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "hover:border-primary/40"}`}>
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold">我能提供</span>
              {kind === "supply" && <CheckCircle2 className="h-5 w-5 text-primary" />}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">发布商品、产能、资源或专业服务</span>
          </button>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">02 / DETAILS</p>
          <h2 className="mt-1 text-lg font-semibold">描述清楚，匹配会更准确</h2>
          <p className="mt-1 text-sm text-muted-foreground">标题和说明尽量具体，方便对方判断是否符合预期。</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className={labelClass} htmlFor="listing-title">{kind === "demand" ? "你要找什么？" : "你能提供什么？"} <span className="text-destructive">*</span></label>
            <input id="listing-title" required minLength={5} maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} className={fieldClass} placeholder={kind === "demand" ? "例如：采购 500 台商用咖啡机" : "例如：供应食品级不锈钢管件"} />
            <p className="mt-1.5 text-xs text-muted-foreground">建议包含品类、关键规格或用途。</p>
          </div>

          {kind === "demand" && (
            <div className="rounded-xl border border-dashed bg-muted/20 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background"><Link2 className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <label className={labelClass} htmlFor="product-url">商品参考链接 <span className="text-xs font-normal text-muted-foreground">选填</span></label>
                  <input id="product-url" type="url" inputMode="url" maxLength={2000} value={productUrl} onChange={(event) => setProductUrl(event.target.value)} className={fieldClass} placeholder="粘贴亚马逊、淘宝、天猫等商品页面链接" />
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">看到合适的商品，直接贴原商品页即可。我们会在需求详情中展示链接，方便供应方查看参考。</p>
                  {productUrl.trim() && getLinkHost(productUrl.trim()) && (
                    <a href={productUrl.trim()} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-background px-3 py-2 text-xs font-medium text-primary hover:underline">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{getLinkHost(productUrl.trim())}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  )}
                </div>
              </div>
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                商品价格、库存和规格以原网站实时页面为准；发布前请核对链接内容，并在说明中写清你的实际采购要求。
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="listing-category-group">一级分类 <span className="text-destructive">*</span></label>
              <select
                id="listing-category-group"
                value={categoryGroup}
                onChange={(event) => {
                  const nextGroup = event.target.value as ListingCategoryGroup;
                  setCategoryGroup(nextGroup);
                  setCategory(listingCategoryGroups[nextGroup][0]);
                }}
                className={fieldClass}
              >
                {listingCategoryGroupNames.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="listing-category">二级分类 <span className="text-destructive">*</span></label>
              <select id="listing-category" value={category} onChange={(event) => setCategory(event.target.value)} className={fieldClass}>
                {!listingCategories.includes(category as (typeof listingCategories)[number]) && categoryGroup === "其他" && (
                  <option value={category}>历史分类（保留原值）：{category}</option>
                )}
                {listingCategoryGroups[categoryGroup].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="listing-description">详细说明 <span className="text-destructive">*</span></label>
            <textarea id="listing-description" required minLength={20} maxLength={5000} rows={6} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-6 outline-none transition focus-visible:ring-2 focus-visible:ring-ring" placeholder={kind === "demand" ? "例如：所需规格、数量、预算区间、交付地区、期望时间、验收要求等。" : "例如：产品规格、可供数量、产地、质量标准、交付能力、资质等。"} />
            <div className="mt-1.5 flex justify-end text-xs text-muted-foreground">{description.length}/5000</div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">03 / TERMS</p>
          <h2 className="mt-1 text-lg font-semibold">数量、地区和价格</h2>
          <p className="mt-1 text-sm text-muted-foreground">暂时无法确定的内容可以留空，后续通过站内消息沟通。</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="listing-location">地区 <span className="text-xs font-normal text-muted-foreground">选填</span></label>
            <input id="listing-location" maxLength={120} value={location} onChange={(event) => setLocation(event.target.value)} className={fieldClass} placeholder="国家 / 城市 / 区域" />
          </div>
          <div>
            <label className={labelClass} htmlFor="listing-quantity">数量 <span className="text-xs font-normal text-muted-foreground">选填</span></label>
            <input id="listing-quantity" maxLength={80} value={quantity} onChange={(event) => setQuantity(event.target.value)} className={fieldClass} placeholder="例如：500" />
          </div>
          <div>
            <label className={labelClass} htmlFor="listing-unit">单位 <span className="text-xs font-normal text-muted-foreground">选填</span></label>
            <input id="listing-unit" maxLength={30} value={unit} onChange={(event) => setUnit(event.target.value)} className={fieldClass} placeholder="件、吨、批次等" />
          </div>
          <div>
            <label className={labelClass} htmlFor="listing-price-type">价格方式</label>
            <select id="listing-price-type" value={priceType} onChange={(event) => setPriceType(event.target.value)} className={fieldClass}>
              <option value="quote">欢迎询价</option><option value="negotiable">价格可议</option><option value="fixed">固定价格</option>
            </select>
          </div>
          {priceType === "fixed" && (
            <>
              <div>
                <label className={labelClass} htmlFor="listing-price-amount">价格金额</label>
                <input id="listing-price-amount" required inputMode="decimal" value={priceAmount} onChange={(event) => setPriceAmount(event.target.value)} className={fieldClass} placeholder="例如：120.00" />
              </div>
              <div>
                <label className={labelClass} htmlFor="listing-currency">币种</label>
                <select id="listing-currency" value={currency} onChange={(event) => setCurrency(event.target.value)} className={fieldClass}>
                  <option>USD</option><option>CNY</option><option>EUR</option><option>JPY</option>
                </select>
              </div>
            </>
          )}
        </div>
      </section>

      {successMessage && (
        <div role="status" aria-live="polite" className="rounded-xl border border-emerald-600/25 bg-emerald-600/5 px-4 py-4">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{successMessage}</p>
          <p className="mt-1 text-xs text-muted-foreground">本次操作已完成，请勿重复提交。</p>
          <Button type="button" size="sm" className="mt-3" onClick={() => router.push(successHref)}>
            {initial ? "返回我的供需信息" : "查看已发布信息"}
          </Button>
        </div>
      )}
      {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}
      <div className="flex flex-col gap-3 rounded-2xl border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="max-w-xl text-xs leading-5 text-muted-foreground">公开发布的信息会展示给所有访客。不要填写密码、私钥、个人证件号或其他敏感信息。发布后仍可编辑或关闭。</p>
        <Button type="submit" disabled={busy || Boolean(successMessage)} className="shrink-0">{busy ? "正在保存…" : successMessage ? "已完成" : initial ? "保存修改" : "发布信息"}</Button>
      </div>
    </form>
  );
}
