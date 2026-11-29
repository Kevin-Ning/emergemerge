import { ListingForm } from "./listing-form";

export const metadata = { title: "发布供给或需求" };

type Props = { searchParams: Promise<{ kind?: string }> };

export default async function PublishPage({ searchParams }: Props) {
  const { kind } = await searchParams;
  const defaultKind = kind === "demand" || kind === "supply" ? kind : undefined;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground">CREATE LISTING</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">发布供给 / 需求</h1>
      <p className="mt-2 text-sm text-muted-foreground">把信息写清楚，让潜在交易对象更容易判断是否匹配。</p>
      <div className="mt-7"><ListingForm defaultKind={defaultKind} /></div>
    </div>
  );
}
