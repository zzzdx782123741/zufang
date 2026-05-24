import { describe, expect, it } from "vitest";
import {
  canDisplayAsVerified,
  getMissingListingRequirements,
  getPublicListingSummary,
  shouldBlockAutomationAction,
  shouldRejectListing
} from "@/domain/rules";
import { listings } from "@/domain/fixtures";

describe("房源审核规则", () => {
  it("低于 L1 的房源不能展示为已核验", () => {
    expect(canDisplayAsVerified("L0")).toBe(false);
    expect(canDisplayAsVerified("L1")).toBe(true);
  });

  it("拒绝 30 天以下过渡月租房源", () => {
    const listing = { ...listings[1], minimumLeaseDays: 7 };
    expect(shouldRejectListing(listing)).toContain("过渡月租最短租期不得低于 30 天");
  });

  it("个人转租缺少同意转租证明时需要补材料", () => {
    const listing = { ...listings[0], subletPermissionStatus: "missing" as const };
    expect(getMissingListingRequirements(listing)).toContain("出租方或管理方同意转租证明");
  });

  it("公开摘要不能暴露内部联系方式和授权证据", () => {
    const summary = getPublicListingSummary(listings[0]);
    expect(summary).not.toHaveProperty("contactMethod");
    expect(summary).not.toHaveProperty("authorizationEvidenceUrl");
    expect(summary.monthlyRent).toBeGreaterThan(0);
  });

  it("阻止高风险自动化动作", () => {
    expect(shouldBlockAutomationAction("bulk_external_scrape")).toBe(true);
    expect(shouldBlockAutomationAction("daily_ops_report")).toBe(false);
  });
});
