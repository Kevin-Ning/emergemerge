import Link from "next/link";
import { env } from "@/lib/env";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} {env.NEXT_PUBLIC_APP_NAME}</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="https://kaptonia.github.io/docs/wiki/eravon.html" target="_blank" rel="noopener noreferrer">Eravon</Link>
            <Link href="https://kaptonia.github.io/docs/wiki/galeed.html" target="_blank" rel="noopener noreferrer">Galeed</Link>
            <Link href="/privacy">隐私政策</Link>
            <Link href="/terms">使用条款</Link>
            <Link href="/cookies">Cookie</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
