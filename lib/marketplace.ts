import { z } from "zod";

export const listingCategoryGroups = {
  "实体商品": [
    "日用消费品",
    "服装、鞋帽与箱包",
    "食品、饮料与农产品",
    "家居、家具与家装用品",
    "消费电子与家电",
    "运动、户外、玩具与宠物用品",
    "汽车、摩托车与配件",
    "办公设备与用品",
    "医疗器械与专业设备",
    "机械设备与工业工具",
    "电子元器件与工业零部件",
    "原材料、化工与能源",
    "建筑材料与工程物资",
    "其他实物商品",
  ],
  "数字产品": [
    "个人软件与应用",
    "电子书、文档与模板",
    "图片、音频、视频与设计素材",
    "游戏内容与虚拟物品",
    "在线课程与知识产品",
    "域名、网站与数字资产",
    "企业软件与 SaaS 产品",
    "数据集、API 与数据产品",
    "其他数字产品",
  ],
  "线上服务": [
    "在线教育、培训与个人辅导",
    "写作、翻译与内容编辑",
    "个人设计与创意服务",
    "个人 IT 与技术支持",
    "软件开发与系统集成",
    "数据处理、分析与 AI 服务",
    "企业设计与创意制作",
    "营销、广告与电商运营",
    "商业、管理与专业咨询",
    "远程客服、行政与运营支持",
    "其他线上服务",
  ],
  "线下服务": [
    "家政、保洁与日常生活服务",
    "搬家、配送与个人物流服务",
    "汽车维修与保养",
    "家居安装、维修与维护",
    "摄影、活动与现场服务",
    "物流、运输与仓储",
    "建筑施工、装修与工程服务",
    "工业设备安装、维修与维护",
    "检测、检验与现场技术服务",
    "劳务、临时用工与专业人员服务",
    "会展与商业活动执行",
    "其他线下服务",
  ],
  "其他": [
    "其他商品",
    "其他服务",
    "暂无法归类",
  ],
} as const;

export type ListingCategoryGroup = keyof typeof listingCategoryGroups;
type CategoryGroupValues = (typeof listingCategoryGroups)[ListingCategoryGroup][number];

export const listingCategoryGroupNames = Object.keys(listingCategoryGroups) as ListingCategoryGroup[];
export const listingCategories = Object.values(listingCategoryGroups).flat() as [CategoryGroupValues, ...CategoryGroupValues[]];

// Historical category values are still accepted when editing old listings.
// They are not offered for new listings, but remain filterable and visible.
export const legacyListingCategories = [
  "工业与制造",
  "原材料",
  "机械设备",
  "电子与零部件",
  "物流与仓储",
  "建筑与工程",
  "农业与食品",
  "软件与数字服务",
  "专业服务",
  "其他",
] as const;

type LegacyListingCategory = (typeof legacyListingCategories)[number];
type ListingCategory = CategoryGroupValues | LegacyListingCategory;

const legacyCategoryAliases: Partial<Record<LegacyListingCategory, { group: ListingCategoryGroup; category: string }>> = {
  "原材料": { group: "实体商品", category: "原材料、化工与能源" },
  "机械设备": { group: "实体商品", category: "机械设备与工业工具" },
  "电子与零部件": { group: "实体商品", category: "电子元器件与工业零部件" },
  "农业与食品": { group: "实体商品", category: "食品、饮料与农产品" },
  "物流与仓储": { group: "线下服务", category: "物流、运输与仓储" },
};

export const allListingCategories = [
  ...listingCategories,
  ...legacyListingCategories,
] as [ListingCategory, ...ListingCategory[]];

export const listingCategoryFilterGroups: Record<ListingCategoryGroup, readonly string[]> = {
  "实体商品": [
    ...listingCategoryGroups["实体商品"],
    ...legacyListingCategories.filter((category) => legacyCategoryAliases[category]?.group === "实体商品"),
  ],
  "数字产品": listingCategoryGroups["数字产品"],
  "线上服务": listingCategoryGroups["线上服务"],
  "线下服务": [
    ...listingCategoryGroups["线下服务"],
    ...legacyListingCategories.filter((category) => legacyCategoryAliases[category]?.group === "线下服务"),
  ],
  "其他": [
    ...listingCategoryGroups["其他"],
    ...legacyListingCategories.filter((category) => !legacyCategoryAliases[category]),
  ],
};

export function getListingCategoryGroup(category: string): ListingCategoryGroup | undefined {
  const group = listingCategoryGroupNames.find((name) =>
    (listingCategoryGroups[name] as readonly string[]).includes(category)
  );
  if (group) return group;
  const alias = legacyCategoryAliases[category as LegacyListingCategory];
  if (alias) return alias.group;
  return category ? "其他" : undefined;
}

export function formatListingCategory(category: string): string {
  const group = getListingCategoryGroup(category);
  if (!group) return category;
  const alias = legacyCategoryAliases[category as LegacyListingCategory];
  if (alias) return `${alias.group} · ${alias.category}`;
  if (legacyListingCategories.includes(category as LegacyListingCategory)) {
    return `其他 · 历史分类：${category}`;
  }
  return `${group} · ${category}`;
}

export function isListingCategoryGroup(value: string): value is ListingCategoryGroup {
  return Object.prototype.hasOwnProperty.call(listingCategoryGroups, value);
}

export const listingKinds = ["supply", "demand"] as const;
export const listingPriceTypes = ["fixed", "negotiable", "quote"] as const;

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || null);

const optionalHttpUrl = z.string().trim().max(2000).optional().transform((value) => value || null).superRefine((value, context) => {
  if (!value) return;
  try {
    const url = new URL(value);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password) {
      context.addIssue({ code: "custom", message: "商品链接必须是有效的 HTTP 或 HTTPS 网页地址" });
    }
  } catch {
    context.addIssue({ code: "custom", message: "请输入有效的商品网页链接" });
  }
});

export const createListingSchema = z.object({
  kind: z.enum(listingKinds),
  title: z.string().trim().min(5).max(100),
  description: z.string().trim().min(20).max(5000),
  category: z.enum(allListingCategories),
  location: optionalText(120),
  quantity: optionalText(80),
  unit: optionalText(30),
  priceType: z.enum(listingPriceTypes),
  priceAmount: optionalText(40),
  currency: z.enum(["USD", "CNY", "EUR", "JPY"]).default("USD"),
  productUrl: optionalHttpUrl,
}).superRefine((value, context) => {
  if (value.priceType === "fixed" && (!value.priceAmount || !/^\d+(\.\d{1,2})?$/.test(value.priceAmount))) {
    context.addIssue({ code: "custom", path: ["priceAmount"], message: "固定价格必须填写有效金额，最多两位小数" });
  }
});

export const updateListingStatusSchema = z.object({
  status: z.enum(["active", "closed"]),
});

export const createListingCommentSchema = z.object({
  body: z.string().trim().min(1, "评论不能为空").max(1000, "评论不能超过 1000 个字符"),
});
