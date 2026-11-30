import { describe, expect, it } from "vitest";
import {
  createListingCommentSchema,
  createListingSchema,
  formatListingCategory,
  getListingCategoryGroup,
  legacyListingCategories,
  listingCategories,
  listingCategoryGroupNames,
  listingCategoryGroups,
  listingCategoryFilterGroups,
} from "@/lib/marketplace";

const validListing = {
  kind: "supply",
  title: "Industrial stainless steel fasteners",
  description: "Available in standard sizes. Please contact us for a detailed quotation.",
  category: "机械设备与工业工具",
  priceType: "quote",
  currency: "USD",
};

describe("marketplace listing validation", () => {
  it("accepts a valid supply listing", () => {
    expect(createListingSchema.parse(validListing).kind).toBe("supply");
  });

  it("accepts a demand listing", () => {
    expect(createListingSchema.parse({ ...validListing, kind: "demand" }).kind).toBe("demand");
  });

  it("accepts an external product reference on a demand listing", () => {
    const result = createListingSchema.parse({ ...validListing, kind: "demand", productUrl: "https://www.amazon.com/dp/B0EXAMPLE" });
    expect(result.productUrl).toBe("https://www.amazon.com/dp/B0EXAMPLE");
  });

  it("rejects non-web product links", () => {
    expect(createListingSchema.safeParse({ ...validListing, kind: "demand", productUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(createListingSchema.safeParse({ ...validListing, kind: "demand", productUrl: "file:///etc/passwd" }).success).toBe(false);
  });

  it("rejects unsupported categories and listing types", () => {
    expect(createListingSchema.safeParse({ ...validListing, category: "unknown" }).success).toBe(false);
    expect(createListingSchema.safeParse({ ...validListing, kind: "auction" }).success).toBe(false);
  });

  it("requires a reasonable title and description", () => {
    expect(createListingSchema.safeParse({ ...validListing, title: "abc" }).success).toBe(false);
    expect(createListingSchema.safeParse({ ...validListing, description: "short" }).success).toBe(false);
  });

  it("exports the approved five-level category structure in order", () => {
    expect(listingCategoryGroupNames).toEqual(["实物商品", "数字产品", "线上服务", "线下服务", "其他"]);
    expect(listingCategoryGroups["实物商品"][0]).toBe("日用消费品");
    expect(listingCategoryGroups["数字产品"][0]).toBe("个人软件与应用");
    expect(listingCategoryGroups["线上服务"][0]).toBe("在线教育、培训与个人辅导");
    expect(listingCategoryGroups["线下服务"][0]).toBe("家政、保洁与日常生活服务");
    expect(listingCategories.length).toBeGreaterThan(0);
  });

  it("keeps historical categories valid for editing existing listings", () => {
    expect(legacyListingCategories).toContain("工业与制造");
    expect(createListingSchema.parse({ ...validListing, category: "工业与制造" }).category).toBe("工业与制造");
    expect(getListingCategoryGroup("工业与制造")).toBe("其他");
    expect(formatListingCategory("工业与制造")).toBe("其他 · 历史分类：工业与制造");
    expect(getListingCategoryGroup("原材料")).toBe("实物商品");
    expect(formatListingCategory("原材料")).toBe("实物商品 · 原材料、化工与能源");
    expect(listingCategoryFilterGroups["实物商品"]).toContain("原材料");
    expect(listingCategoryFilterGroups["线下服务"]).toContain("物流与仓储");
    expect(listingCategoryFilterGroups["其他"]).toContain("工业与制造");
  });

  it("validates fixed prices with up to two decimal places", () => {
    expect(createListingSchema.safeParse({ ...validListing, priceType: "fixed", priceAmount: "120.50" }).success).toBe(true);
    expect(createListingSchema.safeParse({ ...validListing, priceType: "fixed", priceAmount: "120.999" }).success).toBe(false);
    expect(createListingSchema.safeParse({ ...validListing, priceType: "fixed", priceAmount: "abc" }).success).toBe(false);
  });
});

describe("listing comment validation", () => {
  it("accepts and trims a non-empty comment", () => {
    expect(createListingCommentSchema.parse({ body: "  Is this available?  " }).body).toBe("Is this available?");
  });

  it("rejects empty comments and comments over the limit", () => {
    expect(createListingCommentSchema.safeParse({ body: "   " }).success).toBe(false);
    expect(createListingCommentSchema.safeParse({ body: "x".repeat(1001) }).success).toBe(false);
  });
});
