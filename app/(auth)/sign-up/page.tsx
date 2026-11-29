"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Turnstile } from "@/components/turnstile";

export default function SignUpPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, name: name || username, password, turnstileToken: token }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message ?? "注册失败，请稍后重试");
      router.push("/dashboard");
      router.refresh();
    } catch (cause) {
      setErr(cause instanceof Error ? cause.message : "注册失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">创建账户</h1>
        <p className="mt-2 text-sm text-muted-foreground">无需邮箱，用户名不重复即可注册。用户名将用于登录和联系其他用户。</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+"
          placeholder="用户名（3–30 位，字母、数字、_、.）"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          maxLength={60}
          placeholder="显示名称（选填，默认使用用户名）"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="password" required minLength={8} maxLength={128}
          placeholder="密码（至少 8 位）"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Turnstile onVerify={setToken} />
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        <button type="submit" disabled={loading || !token} className="h-10 w-full rounded-md bg-primary text-sm text-primary-foreground disabled:opacity-50">
          {loading ? "正在创建账户…" : "注册"}
        </button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        已有账户？ <Link href="/sign-in" className="underline">登录</Link>
      </p>
    </div>
  );
}
