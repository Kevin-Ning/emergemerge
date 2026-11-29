import Link from "next/link";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "./sign-out-button";

export default async function DashboardPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  const user = session?.user;
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">EMERGEMERGE / ACCOUNT</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight">个人中心</h1>
            <p className="text-xs text-muted-foreground">你好，{user?.name ?? "用户"}。</p>
          </div>
        </div>
        <SignOutButton />
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <Button asChild><Link href="/publish">发布供给 / 需求</Link></Button>
        <Button asChild variant="outline"><Link href="/my-listings">管理我的信息</Link></Button>
        <Button asChild variant="outline"><Link href="/favorites">我的收藏</Link></Button>
        <Button asChild variant="outline"><Link href="/messages">站内消息</Link></Button>
        <Button asChild variant="outline"><Link href="/listings">浏览供需市场</Link></Button>
      </div>
      <div className="mt-8 rounded-xl border p-4">
        <h2 className="font-semibold">交易流程</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">先在 emergemerge 找到交易对象并沟通条件；双方确认后，通过 Eravon 创建独立托管订单。emergemerge 不经手货款，争议按事先约定提交 Galeed 处理。</p>
      </div>
    </div>
  );
}
