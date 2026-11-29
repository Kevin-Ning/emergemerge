import { Suspense } from "react";
import { ListingsClient } from "./listings-client";

export const metadata = {
  title: "供需市场",
  description: "浏览供给与需求信息，搜索合作伙伴并直接沟通。",
};

export default function ListingsPage() {
  return <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-muted-foreground">正在加载市场…</div>}><ListingsClient /></Suspense>;
}
