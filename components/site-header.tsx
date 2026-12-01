"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { SignOutButton } from "@/components/sign-out-button";

function AccountStatus() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const accountLabel = user
    ? user.name?.trim() ||
      (user.email?.endsWith("@accounts.emergemerge.invalid") ? "个人中心" : user.email) ||
      "个人中心"
    : null;

  if (isPending) {
    return <span className="text-xs text-muted-foreground" aria-live="polite">正在读取登录状态…</span>;
  }

  if (user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/dashboard" className="max-w-32 truncate font-medium text-foreground transition-colors hover:text-primary sm:max-w-48" title={accountLabel ?? undefined}>
          {accountLabel}
        </Link>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/sign-in" className="whitespace-nowrap transition-colors hover:text-primary">登录</Link>
      <Link href="/sign-up" className="whitespace-nowrap rounded-md bg-primary px-3 py-2 font-medium text-primary-foreground transition-opacity hover:opacity-90">注册</Link>
    </div>
  );
}

export function SiteHeader() {
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <nav aria-label="主导航" className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-2.5">
        <Link href="/" className="shrink-0 text-base font-semibold tracking-tight">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "Emergemerge"}
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-sm sm:gap-x-6">
          <Link href="/listings" className="whitespace-nowrap transition-colors hover:text-primary">供需市场</Link>
          <Link href="/publish" className="whitespace-nowrap transition-colors hover:text-primary">发布信息</Link>
          <Link href="/history" className="whitespace-nowrap transition-colors hover:text-primary">链上记录</Link>
          <Link href="/messages" className="whitespace-nowrap transition-colors hover:text-primary">站内消息</Link>
          <button
            type="button"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((open) => !open)}
            className="whitespace-nowrap rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            {accountOpen ? "收起账户" : "账户"}
          </button>
          {accountOpen && <AccountStatus />}
        </div>
      </nav>
    </header>
  );
}
