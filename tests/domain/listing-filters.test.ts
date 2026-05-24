import { describe, expect, it } from "vitest";
import { applyListingFilters } from "@/domain/listing-filters";
import { listings } from "@/domain/fixtures";

describe("找房筛选规则", () => {
  it("按区域、预算和房源类型筛选公开房源", () => {
    const result = applyListingFilters(listings, {
      district: "大兴",
      maxRent: 3000,
      listingType: "village_apartment"
    });

    expect(result.map((listing) => listing.id)).toEqual(["apartment-yz-001"]);
  });

  it("按可接受最长起租天数和最低验真等级筛选", () => {
    const result = applyListingFilters(listings, {
      maxMinimumLeaseDays: 30,
      minVerificationLevel: "L1"
    });

    expect(result.map((listing) => listing.id)).toEqual(["transition-wj-001"]);
  });
});
