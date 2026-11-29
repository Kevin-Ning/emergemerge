"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { listingCategories } from "@/lib/marketplace";
import { Button } from "@/components/ui/button";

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
};

export function ListingForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [kind, setKind] = useState(initial?.kind ?? "supply");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? listingCategories[0]);
  const [location, setLocation] = useState(initial?.location ?? "");
  const [quantity, setQuantity] = useState(initial?.quantity ?? "");
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [priceType, setPriceType] = useState(initial?.priceType ?? "quote");
  const [priceAmount, setPriceAmount] = useState(initial?.priceAmount ?? "");
  const [currency, setCurrency] = useState(initial?.currency ?? "USD");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const response = await fetch(initial ? `/api/listings/${initial.id}` : "/api/listings", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, title, description, category, location, quantity, unit, priceType, priceAmount, currency }),
      });
      const payload = await response.json() as { listing?: { id: string }; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "保存失败，请检查信息");
      router.push(initial ? "/my-listings" : `/listings/${payload.listing?.id}`);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "保存失败，请稍后重试");
    } finally {
      setBusy(false);
    }
  }

  const fieldClass = "h-10 w-full rounded-md border bg-background px-3 text-sm";
  const labelClass = "mb-1.5 block text-sm font-medium";

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border p-5 sm:p-7">
      <div>
        <label className={labelClass}>信息类型</label>
        <div className="flex gap-2">
          <Button type="button" variant={kind === "supply" ? "default" : "outline"} onClick={() => setKind("supply")}>我有供应</Button>
          <Button type="button" variant={kind === "demand" ? "default" : "outline"} onClick={() => setKind("demand")}>我有需求</Button>
        </div>
      </div>
      <div><label className={labelClass}>标题</label><input required minLength={5} maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} placeholder="用一句话说明供给或需求" /></div>
      <div><label className={labelClass}>分类</label><select value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass}>{listingCategories.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div><label className={labelClass}>详细说明</label><textarea required minLength={20} maxLength={5000} rows={7} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm leading-6" placeholder="描述规格、质量要求、交付地区、期望时间、资质或其他重要条件。" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelClass}>地区（选填）</label><input maxLength={120} value={location} onChange={(e) => setLocation(e.target.value)} className={fieldClass} placeholder="国家 / 城市 / 区域" /></div>
        <div><label className={labelClass}>数量（选填）</label><input maxLength={80} value={quantity} onChange={(e) => setQuantity(e.target.value)} className={fieldClass} placeholder="例如：500" /></div>
        <div><label className={labelClass}>单位（选填）</label><input maxLength={30} value={unit} onChange={(e) => setUnit(e.target.value)} className={fieldClass} placeholder="件、吨、批次等" /></div>
        <div><label className={labelClass}>价格方式</label><select value={priceType} onChange={(e) => setPriceType(e.target.value)} className={fieldClass}><option value="quote">欢迎询价</option><option value="negotiable">价格可议</option><option value="fixed">固定价格</option></select></div>
      </div>
      {priceType === "fixed" && <div className="grid gap-3 sm:grid-cols-[1fr_140px]"><div><label className={labelClass}>价格金额</label><input required inputMode="decimal" value={priceAmount} onChange={(e) => setPriceAmount(e.target.value)} className={fieldClass} placeholder="例如：120.00" /></div><div><label className={labelClass}>币种</label><select value={currency} onChange={(e) => setCurrency(e.target.value)} className={fieldClass}><option>USD</option><option>CNY</option><option>EUR</option><option>JPY</option></select></div></div>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="max-w-lg text-xs leading-5 text-muted-foreground">公开发布的信息会展示给所有访客。不要填写密码、私钥、个人证件号或其他敏感信息。</p>
        <Button type="submit" disabled={busy}>{busy ? "正在保存…" : initial ? "保存修改" : "发布信息"}</Button>
      </div>
    </form>
  );
}
