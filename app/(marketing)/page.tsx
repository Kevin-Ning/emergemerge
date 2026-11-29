import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FileCheck2, LockKeyhole, MessageCircle, Scale, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  { number: "01", title: "发布需求", description: "买家描述所需商品或服务、数量、预算和交付要求。" },
  { number: "02", title: "响应与沟通", description: "供应商提交报价，双方通过站内私信确认规格、价格和交付条件。" },
  { number: "03", title: "创建托管交易", description: "供应商通过 Eravon 创建订单；买家核对条款并选择认可的判官或行会，再支付货款。" },
  { number: "04", title: "交付、验收与结算", description: "供应商完成交付。买家确认后放款；无人提出争议时，验收期限届满后可按规则推进结算。" },
];

const protections = [
  { icon: LockKeyhole, title: "订单资金隔离", description: "货款进入该订单独立的智能合约，不直接交给供应商。" },
  { icon: FileCheck2, title: "规则事先确定", description: "交易条款、判官报价和争议处理档位在签约时确定。" },
  { icon: Scale, title: "第三方争议裁决", description: "双方认可的判官依据事先约定的规则和提交的证据作出裁决。" },
  { icon: ShieldCheck, title: "链上记录可核验", description: "订单状态、资金结算和裁决结果可通过链上记录核验。" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <section className="space-y-6 py-6 sm:py-10">
        <Image
          src="/transaction-flow.svg"
          alt="供需撮合、Eravon 资金托管、交付验收及 Galeed 争议裁决流程与交易保障"
          width={1440}
          height={820}
          priority
          className="h-auto w-full rounded-2xl border bg-white"
        />
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link href="/sign-up">注册并发布需求 <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/messages"><MessageCircle className="mr-2 h-4 w-4" />站内消息</Link></Button>
        </div>
      </section>

      <section id="protections" className="py-14 sm:py-16">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-sm font-semibold text-muted-foreground">TRANSACTION PROTECTIONS</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">保障机制贯穿交易全过程</h2>
          <p className="mt-3 text-muted-foreground">不是平台代收代付，也不是平台自行仲裁；每个环节由对应的工具和规则负责。</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {protections.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl border p-5">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-muted"><Icon className="h-5 w-5" /></div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 grid gap-3 rounded-2xl bg-muted/50 p-5 sm:grid-cols-3">
          <div><p className="font-semibold">emergemerge</p><p className="mt-1 text-sm text-muted-foreground">供需发布、搜索发现、报价和站内沟通</p></div>
          <div><p className="font-semibold">Eravon</p><p className="mt-1 text-sm text-muted-foreground">订单创建、资金托管和合约结算</p></div>
          <div><p className="font-semibold">Galeed</p><p className="mt-1 text-sm text-muted-foreground">判官与行会体系、争议裁决和记录</p></div>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">说明：验收期限届满并不意味着合约会自行发起交易；需要外部账户调用合约推进结算。具体支持的链、资产、费用及裁决流程以 Eravon 当前协议和交易条款为准。</p>
      </section>
      <section className="rounded-2xl border p-6 text-center sm:p-8">
        <h2 className="text-2xl font-bold">先找到合适的交易对象</h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">通过站内消息沟通需求和报价，确认意向后再进入独立托管交易流程。</p>
        <Button asChild className="mt-5"><Link href="/sign-up">开始使用 <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </section>
    </div>
  );
}
