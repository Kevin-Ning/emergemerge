import { z } from "zod";

export const listingCategories = [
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

export const listingKinds = ["supply", "demand"] as const;
export const listingPriceTypes = ["fixed", "negotiable", "quote"] as const;

const optionalText = (max: number) => z.string().trim().max(max).optional().transform((value) => value || null);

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
}).superRefine((value, context) => {
  if (value.priceType === "fixed" && (!value.priceAmount || !/^\d+(\.\d{1,2})?$/.test(value.priceAmount))) {
    context.addIssue({ code: "custom", path: ["priceAmount"], message: "固定价格必须填写有效金额，最多两位小数" });
  }
});

export const updateListingStatusSchema = z.object({
  status: z.enum(["active", "closed"]),
});
