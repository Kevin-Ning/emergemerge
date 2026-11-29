"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { readApiResponse } from "@/lib/client-api";

export function ListingActions({ listingId, status }: { listingId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const actionInProgress = useRef(false);

  async function updateStatus(nextStatus: "active" | "closed") {
    if (actionInProgress.current || deleted) return;
    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      await readApiResponse<{ listing: { id: string } }>(response, "状态更新失败");
      setNotice(nextStatus === "active" ? "信息已重新发布。" : "信息已关闭。");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "状态更新失败");
    } finally {
      setBusy(false);
      actionInProgress.current = false;
    }
  }

  async function remove() {
    if (actionInProgress.current || deleted) return;
    if (!window.confirm("确定删除这条信息吗？删除后无法恢复。")) return;
    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    let completed = false;
    try {
      const response = await fetch(`/api/listings/${listingId}`, { method: "DELETE" });
      await readApiResponse<{ ok: boolean }>(response, "删除失败");
      setDeleted(true);
      setNotice("删除成功，信息已从你的发布列表中移除。");
      completed = true;
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "删除失败");
    } finally {
      setBusy(false);
      if (!completed) actionInProgress.current = false;
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="outline"><Link href={`/my-listings/${listingId}/edit`}>编辑</Link></Button>
      <Button type="button" size="sm" variant="outline" disabled={busy || deleted} onClick={() => void updateStatus(status === "active" ? "closed" : "active")}>{status === "active" ? "关闭信息" : "重新发布"}</Button>
      <Button type="button" size="sm" variant="destructive" disabled={busy || deleted} onClick={() => void remove()}>{deleted ? "已删除" : "删除"}</Button>
      {notice && <span role="status" aria-live="polite" className="text-xs text-emerald-700 dark:text-emerald-400">{notice}</span>}
      {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
