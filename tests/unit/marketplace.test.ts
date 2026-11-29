import { describe, expect, it } from "vitest";
import { createListingSchema, listingCategories } from "@/lib/marketplace";

const validListing = {
  kind: "supply",
  title: "Industrial stainless steel fasteners",
  description: "Available in standard sizes. Please contact us for a detailed quotation.",
  category: "工业与制造",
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

  it("rejects unsupported categories and listing types", () => {
    expect(createListingSchema.safeParse({ ...validListing, category: "unknown" }).success).toBe(false);
    expect(createListingSchema.safeParse({ ...validListing, kind: "auction" }).success).toBe(false);
  });

  it("requires a reasonable title and description", () => {
    expect(createListingSchema.safeParse({ ...validListing, title: "abc" }).success).toBe(false);
    expect(createListingSchema.safeParse({ ...validListing, description: "short" }).success).toBe(false);
  });

  it("exports a non-empty category set for the UI", () => {
    expect(listingCategories.length).toBeGreaterThan(0);
  });
});
