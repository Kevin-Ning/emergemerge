import Link from "next/link";
import { env } from "@/lib/env";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="font-semibold tracking-tight">{env.NEXT_PUBLIC_APP_NAME}</Link>
          <div className="flex items-center gap-3 text-sm sm:gap-6">
            <Link href="/listings">供需市场</Link>
            <Link href="/publish">发布信息</Link>
            <Link href="/messages">站内消息</Link>
            <Link href="/sign-in">登录</Link>
            <Link href="/sign-up" className="rounded-md bg-primary px-3 py-2 text-primary-foreground">注册</Link>
          </div>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} {env.NEXT_PUBLIC_APP_NAME}</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="https://kaptonia.github.io/docs/dev/eravon-verify.html" target="_blank" rel="noopener noreferrer">Eravon</Link>
            <Link href="https://kaptonia.github.io/docs/dev/galeed-verify.html" target="_blank" rel="noopener noreferrer">Galeed</Link>
            <Link href="/privacy">隐私政策</Link>
            <Link href="/terms">使用条款</Link>
            <Link href="/cookies">Cookie</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
