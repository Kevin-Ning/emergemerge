"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type ListingKind = "供应" | "需求";
type KindFilter = "全部" | ListingKind;

type Listing = {
  id: number;
  kind: ListingKind;
  title: string;
  category: string;
  description: string;
  region: string;
  tags: string[];
};

const categories = [
  { name: "原材料", icon: "🧱", description: "工业原料、包装材料、辅料" },
  { name: "设备采购", icon: "⚙️", description: "生产设备、工具、仪器" },
  { name: "产品商品", icon: "📦", description: "各类商品与成品" },
  { name: "专业服务", icon: "🧩", description: "技术、设计、咨询与外包" },
  { name: "物流运输", icon: "🚚", description: "运输、仓储与供应链服务" },
  { name: "其他信息", icon: "🤝", description: "更多合作机会" },
];

const demoListings: Listing[] = [
  {
    id: 1,
    kind: "供应",
    title: "长期供应 304 / 316 不锈钢板材",
    category: "原材料",
    description: "支持按规格切割与批量交付，可根据采购要求沟通材质和交期。",
    region: "示例地区 · 华东",
    tags: ["批量供应", "支持定制"],
  },
  {
    id: 2,
    kind: "需求",
    title: "采购食品级包装袋，寻找稳定供货商",
    category: "原材料",
    description: "希望支持小批量打样及后续稳定供货，欢迎符合要求的供应商沟通。",
    region: "示例地区 · 华东",
    tags: ["长期合作", "可先打样"],
  },
  {
    id: 3,
    kind: "供应",
    title: "提供国内干线运输与仓配服务",
    category: "物流运输",
    description: "可根据运输线路、货物类型和预计货量，沟通合适的物流方案。",
    region: "示例地区 · 华南",
    tags: ["干线运输", "仓储配送"],
  },
  {
    id: 4,
    kind: "需求",
    title: "寻找二手数控加工设备",
    category: "设备采购",
    description: "意向采购数控加工设备，设备状况、配套附件和售后条件均可沟通。",
    region: "示例地区 · 华北",
    tags: ["设备采购", "支持议价"],
  },
  {
    id: 5,
    kind: "供应",
    title: "企业网站与业务系统定制开发",
    category: "专业服务",
    description: "提供网站建设、业务流程系统和数据报表相关的定制开发服务。",
    region: "线上服务",
    tags: ["软件开发", "按需定制"],
  },
  {
    id: 6,
    kind: "需求",
    title: "求购办公家具一批",
    category: "产品商品",
    description: "计划采购办公桌椅及配套家具，具体数量、款式和交付安排可沟通。",
    region: "示例地区 · 华中",
    tags: ["批量采购", "欢迎报价"],
  },
];

export default function MarketplaceHome() {
  const [kind, setKind] = useState<KindFilter>("全部");
  const [category, setCategory] = useState("全部分类");
  const [keyword, setKeyword] = useState("");

  const filteredListings = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLocaleLowerCase();

    return demoListings.filter((listing) => {
      const matchesKind = kind === "全部" || listing.kind === kind;
      const matchesCategory =
        category === "全部分类" || listing.category === category;
      const searchableText = [
        listing.title,
        listing.category,
        listing.description,
        listing.region,
        ...listing.tags,
      ]
        .join(" ")
        .toLocaleLowerCase();
      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        searchableText.includes(normalizedKeyword);

      return matchesKind && matchesCategory && matchesKeyword;
    });
  }, [category, kind, keyword]);

  const selectCategory = (nextCategory: string) => {
    setCategory(nextCategory);
    document.getElementById("latest-listings")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-slate-900">
      <section className="relative isolate overflow-hidden bg-[#122b25]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-36 h-[30rem] w-[30rem] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-20 h-[22rem] w-[22rem] rounded-full border border-white/10"
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-100/10 px-3 py-1.5 text-sm text-emerald-100">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-300" />
              连接供给与需求，让合作更简单
            </div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              让好资源被看见
              <span className="mt-2 block text-emerald-300">让真实需求被回应</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              发布你的产品、服务或采购需求，在一个清晰开放的信息空间里，发现资源、寻找合作伙伴。
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/sign-up"
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-emerald-300 px-6 text-sm font-semibold text-[#10251f] transition hover:bg-emerald-200"
              >
                发布供需信息 <span aria-hidden="true" className="ml-2">→</span>
              </Link>
              <a
                href="#latest-listings"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                浏览最新信息
              </a>
            </div>
            <p className="mt-5 text-xs text-slate-400">
              无论你是寻找供应商，还是希望展示自己的产品与服务，都可以从这里开始。
            </p>
          </div>

          <div className="mx-auto w-full max-w-md lg:ml-auto">
            <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl shadow-black/10 backdrop-blur-sm sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-200">供需信息，一目了然</span>
                <span className="rounded-full bg-emerald-300/15 px-2.5 py-1 text-xs text-emerald-200">双向发布</span>
              </div>
              <div className="mt-5 space-y-3">
                <div className="rounded-xl bg-white p-4 text-slate-900">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-xl">📦</span>
                    <div>
                      <div className="text-sm font-semibold">我有供应</div>
                      <div className="mt-1 text-xs text-slate-500">展示产品、库存与服务能力</div>
                    </div>
                    <span className="ml-auto text-lg text-emerald-700">↗</span>
                  </div>
                </div>
                <div className="rounded-xl bg-white p-4 text-slate-900">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-xl">🔎</span>
                    <div>
                      <div className="text-sm font-semibold">我有需求</div>
                      <div className="mt-1 text-xs text-slate-500">说明采购意向与合作要求</div>
                    </div>
                    <span className="ml-auto text-lg text-amber-700">↗</span>
                  </div>
                </div>
              </div>
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>信息发布</span>
                  <span>资源展示</span>
                  <span>合作沟通</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full bg-emerald-300" />
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-400">
                  从发布信息到建立联系，让每一步都更直接。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-800">按行业与场景查找</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">从你关心的类别开始</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-500">
            选择一个类别，快速筛选相关供应和需求信息。
          </p>
        </div>
        <div id="categories" className="mt-7 grid scroll-mt-6 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => selectCategory(item.name)}
              className={`group rounded-xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-sm ${
                category === item.name
                  ? "border-emerald-400 bg-white shadow-sm"
                  : "border-slate-200 bg-white/70"
              }`}
              aria-pressed={category === item.name}
            >
              <span className="text-2xl" aria-hidden="true">{item.icon}</span>
              <span className="mt-3 block text-sm font-semibold">{item.name}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="latest-listings" className="scroll-mt-6 border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-800">发现合作机会</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">最新供需信息</h2>
              <p className="mt-2 text-sm text-slate-500">搜索关键词，或按供应类型和信息类别筛选。</p>
            </div>
            <Link
              href="/sign-up"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#153b31] px-5 text-sm font-semibold text-white transition hover:bg-[#205344]"
            >
              免费发布信息 <span aria-hidden="true" className="ml-2">＋</span>
            </Link>
          </div>

          <div className="mt-7 flex flex-col gap-3 lg:flex-row">
            <label className="flex min-h-12 flex-1 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100">
              <span aria-hidden="true" className="text-lg text-slate-400">⌕</span>
              <span className="sr-only">搜索供需信息</span>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="搜索产品、服务、采购需求或关键词"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              {keyword.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setKeyword("")}
                  className="shrink-0 text-xs text-slate-500 hover:text-slate-900"
                >
                  清除
                </button>
              ) : null}
            </label>
            <div className="flex min-h-12 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              {(["全部", "供应", "需求"] as KindFilter[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setKind(option)}
                  aria-pressed={kind === option}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                    kind === option
                      ? "bg-[#153b31] text-white shadow-sm"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {option === "全部" ? "全部信息" : option}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("全部分类")}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                category === "全部分类"
                  ? "border-emerald-700 bg-emerald-800 text-white"
                  : "border-slate-200 text-slate-600 hover:border-emerald-400"
              }`}
            >
              全部分类
            </button>
            {categories.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setCategory(item.name)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  category === item.name
                    ? "border-emerald-700 bg-emerald-800 text-white"
                    : "border-slate-200 text-slate-600 hover:border-emerald-400"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              找到 <span className="font-semibold text-slate-900">{filteredListings.length}</span> 条示例信息
            </p>
            <span className="text-xs text-slate-400">以下为页面演示内容</span>
          </div>

          {filteredListings.length > 0 ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredListings.map((listing) => (
                <article
                  key={listing.id}
                  className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        listing.kind === "供应"
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {listing.kind}信息
                    </span>
                    <span className="text-xs text-slate-400">{listing.category}</span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold leading-7 text-slate-900">{listing.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{listing.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {listing.tags.map((tag) => (
                      <span key={tag} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true">⌖</span>{listing.region}
                    </span>
                    <span>演示信息</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <p className="font-medium text-slate-800">没有找到匹配的信息</p>
              <p className="mt-2 text-sm text-slate-500">试试其他关键词，或切换供应、需求和信息类别。</p>
              <button
                type="button"
                onClick={() => {
                  setKeyword("");
                  setKind("全部");
                  setCategory("全部分类");
                }}
                className="mt-4 text-sm font-semibold text-emerald-800 hover:text-emerald-700"
              >
                重置筛选条件
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="publish" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-6 rounded-2xl bg-[#e9f1ec] p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald-900">让机会主动找到你</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              有好产品，或正在寻找资源？
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              发布清晰的供应或需求信息，让潜在合作伙伴更容易了解你的业务。
            </p>
          </div>
          <Link
            href="/sign-up"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-[#153b31] px-6 text-sm font-semibold text-white transition hover:bg-[#205344]"
          >
            注册并发布信息 <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </div>
        <p className="mt-5 text-center text-xs leading-5 text-slate-400">
          当前页面为首页交互原型，展示内容为示例数据；账号登录后的真实发布、联系和管理功能将在后续阶段接入。
        </p>
      </section>
    </div>
  );
}
