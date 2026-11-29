import { ListingForm } from "./listing-form";

export const metadata = { title: "发布供给或需求" };

type Props = { searchParams: Promise<{ kind?: string }> };

export default async function PublishPage({ searchParams }: Props) {
  const { kind } = await searchParams;
  const defaultKind = kind === "demand" || kind === "supply" ? kind : undefined;
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">CREATE LISTING</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold tracking-tight">发布供给 / 需求</h1>
        <p className="text-xs text-muted-foreground">把信息写清楚，让潜在交易对象更容易判断是否匹配。</p>
      </div>
      <div className="mt-5"><ListingForm defaultKind={defaultKind} /></div>
    </div>
  );
}
