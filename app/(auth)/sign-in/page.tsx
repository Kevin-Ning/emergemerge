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

  async function onPasskey() {
    setErr(null);
    const result = await signIn.passkey();
    if (result?.error) setErr(result.error.message ?? "Passkey 登录失败");
    else {
      router.push("/dashboard");
      router.refresh();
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
      <button onClick={onPasskey} className="h-10 w-full rounded-md border text-sm">使用 Passkey 登录</button>
      <p className="text-center text-sm text-muted-foreground">
        还没有账户？ <Link href="/sign-up" className="underline">注册</Link>
      </p>
    </div>
  );
}
