"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ListingActions({ listingId, status }: { listingId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(nextStatus: "active" | "closed") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "状态更新失败");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "状态更新失败");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("确定删除这条信息吗？删除后无法恢复。")) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}`, { method: "DELETE" });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "删除失败");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "删除失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="outline"><Link href={`/my-listings/${listingId}/edit`}>编辑</Link></Button>
      <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void updateStatus(status === "active" ? "closed" : "active")}>{status === "active" ? "关闭信息" : "重新发布"}</Button>
      <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => void remove()}>删除</Button>
      {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
