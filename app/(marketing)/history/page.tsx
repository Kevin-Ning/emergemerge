import { BarChart3, FileSearch, Gavel } from "lucide-react";

export const metadata = {
  title: "链上记录",
  description: "链上交易、裁决记录查询与数据统计功能规划。",
};

const plannedFeatures = [
  {
    icon: FileSearch,
    title: "链上交易记录查询",
    description: "查询与交易相关的链上订单、资金托管和结算记录。",
  },
  {
    icon: Gavel,
    title: "裁决记录查询",
    description: "查询与争议处理相关的裁决流程、证据记录和裁决结果。",
  },
  {
    icon: BarChart3,
    title: "数据统计",
    description: "汇总交易、履约和裁决等数据，提供整体情况统计。",
  },
];

export default function HistoryPage() {
  return (
    <div className="mx-auto min-h-[65vh] max-w-6xl px-4 py-6 sm:py-8">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">EMERGEMERGE / ON-CHAIN RECORDS</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight">链上记录</h1>
            <p className="text-xs leading-5 text-muted-foreground">用于查看链上交易、裁决记录和相关统计数据。相关功能待实现。</p>
          </div>
        </div>
        <span className="rounded-full border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">功能规划中</span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {plannedFeatures.map(({ icon: Icon, title, description }) => (
          <section key={title} className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <h2 className="mt-5 text-base font-semibold">{title}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{description}</p>
            <div className="mt-5 border-t pt-4">
              <span className="text-xs font-medium text-muted-foreground">待实现</span>
            </div>
          </section>
        ))}
      </div>

      <p className="mt-6 text-xs leading-5 text-muted-foreground">当前仅展示功能规划，不代表已经接入 Eravon 或 Galeed 的数据，也不会在此生成或展示尚未核验的交易、裁决记录。</p>
    </div>
  );
}
