import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/app/(marketing)/listings/favorite-button";

export const metadata = { title: "我的收藏" };

export default async function FavoritesPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const items = await repos.listings.listFavorites(session.user.id);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">我的收藏</h1>
      <p className="mt-2 text-sm text-muted-foreground">收藏感兴趣的供给与需求，方便之后继续联系。</p>
      {items.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed p-12 text-center">
          <p className="font-medium">还没有收藏的信息</p>
          <Button asChild className="mt-5"><Link href="/listings">浏览供需市场</Link></Button>
        </div>
      ) : (
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="rounded-2xl border p-5">
              <span className="text-xs text-muted-foreground">{item.kind === "supply" ? "供应" : "需求"} · {item.category}</span>
              <Link href={`/listings/${item.id}`} className="mt-2 block text-lg font-semibold hover:underline">{item.title}</Link>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <div className="mt-4"><FavoriteButton listingId={item.id} /></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
