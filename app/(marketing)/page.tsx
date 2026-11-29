import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <section className="space-y-6">
        <div className="mb-8 flex flex-wrap justify-center gap-5">
          <Button asChild className="h-20 min-w-[300px] rounded-xl px-10 text-2xl font-bold shadow-lg transition-transform hover:-translate-y-0.5">
            <Link href="/listings"><Search className="mr-3 h-7 w-7" />浏览供需市场</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-20 min-w-[300px] rounded-xl border-2 px-10 text-2xl font-bold shadow-md transition-transform hover:-translate-y-0.5">
            <Link href="/publish">发布供给 / 需求 <ArrowRight className="ml-3 h-7 w-7" /></Link>
          </Button>
        </div>
        <Image
          src="/transaction-flow.svg"
          alt="emergemerge 供需撮合流程：发布需求、发现供应商、沟通报价、Eravon 托管交易、交付验收；发生争议时由 Galeed 判官裁决。底部说明资金隔离、规则透明、第三方裁决和链上可核验四重保障，不依赖身份，信誉从 0 生长。"
          width={1440}
          height={870}
          unoptimized
          loading="eager"
          className="h-auto w-full rounded-2xl border bg-white"
        />
      </section>

      <section className="mt-12 grid gap-4 border-t py-8 sm:grid-cols-3">
        <div>
          <h2 className="font-semibold">emergemerge</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">供需信息发布、搜索发现、报价沟通和交易前联系。</p>
        </div>
        <div>
          <h2 className="font-semibold">Eravon</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">双方确认条件后，创建独立订单并通过合约托管和结算资金。</p>
        </div>
        <div>
          <h2 className="font-semibold">Galeed</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">发生争议时，按事先约定的规则提交证据并由判官 / 行会处理。</p>
        </div>
      </section>
      <p className="text-xs leading-5 text-muted-foreground">说明：emergemerge 不经手交易资金，也不执行仲裁。验收期限届满不代表合约会自动发起结算交易，仍需外部账户按协议推进。Eravon 当前支持的链、资产与裁决选项以其实际协议为准。</p>
    </div>
  );
}
