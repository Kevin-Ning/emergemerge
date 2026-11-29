import Link from "next/link";
import { env } from "@/lib/env";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-sm text-white">供</span>
            <span>{env.NEXT_PUBLIC_APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-4 text-sm sm:gap-7">
            <Link href="/#categories" className="hidden text-slate-600 transition hover:text-emerald-800 sm:inline">浏览分类</Link>
            <Link href="/#latest-listings" className="hidden text-slate-600 transition hover:text-emerald-800 sm:inline">供需信息</Link>
            <Link href="/sign-in" className="text-slate-600 transition hover:text-emerald-800">登录</Link>
            <Link href="/sign-up" className="inline-flex min-h-9 items-center rounded-lg bg-emerald-800 px-4 font-medium text-white transition hover:bg-emerald-700">免费发布</Link>
          </div>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-slate-500 sm:px-8">
          <span>© {new Date().getFullYear()} {env.NEXT_PUBLIC_APP_NAME}</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-slate-900">隐私政策</Link>
            <Link href="/terms" className="hover:text-slate-900">使用条款</Link>
            <Link href="/cookies" className="hover:text-slate-900">Cookie</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
