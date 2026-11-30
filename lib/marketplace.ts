import { z } from "zod";

export const listingCategoryGroups = {
  "实体商品": [
    "消费电子与家电",
    "家居与办公用品",
    "服装鞋帽与箱包",
    "食品饮料与日用消费品",
    "汽车、交通工具与配件",
    "工业设备与机械",
    "医疗与健康用品",
    "体育、户外与文娱用品",
    "其他实体商品",
  ],
  "虚拟商品": [
    "软件许可与数字工具",
    "数字内容与媒体",
    "图片、音视频与设计素材",
    "电子书、文档与模板",
    "游戏内容与虚拟物品",
    "在线课程与知识产品",
    "域名、网站与数字资产",
    "其他虚拟商品",
  ],
  "线上服务": [
    "软件开发与 IT 技术",
    "网站运维与云服务",
    "数据处理、分析与 AI 服务",
    "设计、视频与内容制作",
    "营销、广告与媒体运营",
    "翻译、写作与文案",
    "商业、法律与财税咨询",
    "在线教育与培训",
    "远程客服与行政支持",
    "其他线上服务",
  ],
  "线下服务": [
    "安装、维修与设备维护",
    "物流、运输与仓储",
    "建筑、装修与工程施工",
    "保洁、家政与物业服务",
    "现场技术支持、检测与验收",
    "人力、劳务与临时用工",
    "餐饮、活动与会展服务",
    "其他线下服务",
  ],
  "原材料与供应": [
    "综合原材料",
    "金属与矿产原料",
    "化工、塑料与橡胶原料",
    "木材、纸张与包装材料",
    "纺织、皮革与辅料",
    "建筑与装饰材料",
    "农业原料、农资与饲料",
    "电子元器件与工业零部件",
    "生产加工与 OEM/ODM",
    "批发渠道与长期供货",
    "其他原材料与供应",
  ],
} as const;

export type ListingCategoryGroup = keyof typeof listingCategoryGroups;
type CategoryGroupValues = (typeof listingCategoryGroups)[ListingCategoryGroup][number];

export const listingCategoryGroupNames = Object.keys(listingCategoryGroups) as ListingCategoryGroup[];
export const listingCategories = Object.values(listingCategoryGroups).flat() as [CategoryGroupValues, ...CategoryGroupValues[]];

export function getListingCategoryGroup(category: string): ListingCategoryGroup | undefined {
  return listingCategoryGroupNames.find((group) =>
    (listingCategoryGroups[group] as readonly string[]).includes(category)
  );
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
  category: z.enum(listingCategories),
  location: optionalText(120),
  quantity: optionalText(80),
  unit: optionalText(30),
  priceType: z.enum(listingPriceTypes),
  priceAmount: optionalText(40),
  currency: z.enum(["USD", "CNY", "EUR", "JPY"]).default("USD"),
  productUrl: optionalHttpUrl,
}).superRefine((value, context) => {
  if (value.priceType === "fixed" && (!value.priceAmount || !/^\\d+(\\.\\d{1,2})?$/.test(value.priceAmount))) {
    context.addIssue({ code: "custom", path: ["priceAmount"], message: "固定价格必须填写有效金额，最多两位小数" });
  }
});

export const updateListingStatusSchema = z.object({
  status: z.enum(["active", "closed"]),
});

export const createListingCommentSchema = z.object({
  body: z.string().trim().min(1, "评论不能为空").max(1000, "评论不能超过 1000 个字符"),
});
