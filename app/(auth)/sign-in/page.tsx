"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";
import { Turnstile } from "@/components/turnstile";

export default function SignInPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const result = identifier.includes("@")
      ? await signIn.email({ email: identifier.trim(), password, callbackURL: "/dashboard" })
      : await signIn.username({ username: identifier.trim(), password, callbackURL: "/dashboard" });
    setLoading(false);
    if (result.error) setErr(result.error.message ?? "登录失败");
    else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  async function onGoogleSignIn() {
    setErr(null);
    setGoogleLoading(true);
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (result?.error) {
        setErr(result.error.message ?? "Google 登录失败");
        setGoogleLoading(false);
      }
    } catch {
      setErr("暂时无法使用 Google 登录，请稍后重试。");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">登录</h1>
        <p className="mt-2 text-sm text-muted-foreground">使用用户名登录；已有旧账户也可以继续使用邮箱。</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-3">
        <input required placeholder="用户名或旧账户邮箱" autoComplete="username" className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        <input type="password" required placeholder="密码" autoComplete="current-password" className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Turnstile onVerify={setToken} />
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        <button type="submit" disabled={loading || !token} className="h-10 w-full rounded-md bg-primary text-sm text-primary-foreground disabled:opacity-50">
          {loading ? "正在登录…" : "登录"}
        </button>
      </form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
        <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">或者</span></div>
      </div>
      <button
        type="button"
        onClick={onGoogleSignIn}
        disabled={googleLoading}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-md border bg-background text-sm transition-colors hover:bg-muted/50 disabled:opacity-50"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1Z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.99.66-2.25 1.05-3.71 1.05-2.86 0-5.28-1.93-6.15-4.53H2.16v2.84A11 11 0 0 0 12 23Z" />
          <path fill="#FBBC05" d="M5.85 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.35-2.1V7.06H2.16A11 11 0 0 0 1 12c0 1.78.43 3.46 1.16 4.94l3.69-2.84Z" />
          <path fill="#EA4335" d="M12 5.37c1.62 0 3.06.56 4.2 1.66l3.15-3.15C17.45 2.15 14.96 1 12 1A11 11 0 0 0 2.16 7.06L5.85 9.9C6.72 7.3 9.14 5.37 12 5.37Z" />
        </svg>
        {googleLoading ? "正在跳转到 Google…" : "使用 Google 账号登录"}
      </button>
      {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
      <p className="text-center text-sm text-muted-foreground">
        还没有账户？ <Link href="/sign-up" className="underline">注册</Link>
      </p>
    </div>
  );
}
