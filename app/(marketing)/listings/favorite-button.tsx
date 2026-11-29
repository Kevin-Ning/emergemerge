"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function FavoriteButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [favorited, setFavorited] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}/favorite`, { method: "POST" });
      if (response.status === 401) {
        router.push("/sign-in");
        return;
      }
      const payload = await response.json() as { favorited?: boolean; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "收藏操作失败");
      setFavorited(Boolean(payload.favorited));
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "收藏操作失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button type="button" variant="outline" size="sm" onClick={toggle} disabled={busy}>
        {busy ? "处理中…" : favorited ? "已收藏 · 取消收藏" : "收藏信息"}
      </Button>
      {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
