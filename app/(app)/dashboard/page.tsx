import Link from "next/link";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "./sign-out-button";

export default async function DashboardPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  const user = session?.user;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">个人中心</h1>
        <SignOutButton />
      </div>
      <p className="mt-4 text-muted-foreground">你好，{user?.name ?? user?.email}。</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href="/messages">打开站内消息</Link></Button>
        <form action="/api/stripe/portal" method="POST">
          <Button type="submit" variant="outline">管理订阅</Button>
        </form>
      </div>
    </div>
  );
}
