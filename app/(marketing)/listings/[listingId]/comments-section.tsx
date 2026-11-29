"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Send } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { readApiResponse } from "@/lib/client-api";
import { Button } from "@/components/ui/button";

type ListingComment = {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string | null; username: string | null } | null;
};

export function CommentsSection({ listingId }: { listingId: string }) {
  const { data: session, isPending: sessionPending } = useSession();
  const [comments, setComments] = useState<ListingComment[]>([]);
  const [commentCount, setCommentCount] = useState(0);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/listings/${listingId}/comments`, { cache: "no-store" })
      .then((response) => readApiResponse<{ comments: ListingComment[]; commentCount: number }>(response))
      .then((payload) => { if (active) { setComments(payload.comments); setCommentCount(payload.commentCount); } })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "评论加载失败");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [listingId]);

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const payload = await readApiResponse<{ comment: ListingComment }>(response);
      setComments((current) => [...current, payload.comment]);
      setCommentCount((current) => current + 1);
      setBody("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "评论发布失败");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="comments" className="mt-7 scroll-mt-24 rounded-2xl border bg-card p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            评论与交流
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">围绕这条供需信息补充问题、规格或合作建议。</p>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{commentCount} 条评论</span>
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}

      <div className="mt-5 space-y-4">
        {loading ? (
          <p className="py-4 text-center text-sm text-muted-foreground">正在加载评论…</p>
        ) : comments.length === 0 ? (
          <p className="rounded-xl border border-dashed py-7 text-center text-sm text-muted-foreground">{error ? "暂时无法加载评论，请稍后重试。" : "还没有评论，欢迎发表第一条评论。"}</p>
        ) : comments.map((comment) => (
          <article key={comment.id} className="border-b pb-4 last:border-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">{comment.author?.name || (comment.author?.username ? `@${comment.author.username}` : "已注销用户")}</p>
              <time className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</time>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{comment.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-5 border-t pt-5">
        {session?.user ? (
          <form onSubmit={submitComment} className="space-y-3">
            <label htmlFor={`comment-${listingId}`} className="text-sm font-medium">发表你的评论</label>
            <textarea
              id={`comment-${listingId}`}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="可以询问产品规格、数量、交付安排，或补充合作建议…"
              className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{body.length}/1000</span>
              <Button type="submit" size="sm" disabled={!body.trim() || sending}>
                <Send className="mr-2 h-3.5 w-3.5" />
                {sending ? "发布中…" : "发表评论"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{sessionPending ? "正在确认登录状态…" : "登录后即可发表评论。"}</p>
            {!sessionPending && <Button asChild size="sm" variant="outline"><Link href={`/sign-in?callbackURL=${encodeURIComponent(`/listings/${listingId}#comments`)}`}>登录后评论</Link></Button>}
          </div>
        )}
      </div>
    </section>
  );
}
