import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { repos } from "@/db/repo/d1";
import { ListingForm } from "@/app/(app)/publish/listing-form";

type Props = { params: Promise<{ listingId: string }> };

export default async function EditListingPage({ params }: Props) {
  const { listingId } = await params;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const items = await repos.listings.listByOwner(session.user.id);
  const item = items.find((row) => row.id === listingId);
  if (!item) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm font-semibold text-muted-foreground">EDIT LISTING</p>
      <h1 className="mt-1 text-3xl font-bold">编辑信息</h1>
      <div className="mt-7"><ListingForm initial={item} /></div>
    </div>
  );
}
