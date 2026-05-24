import { describe, expect, it } from "vitest";
import { assertListingStatusTransition, buildAuditLogEntry } from "@/domain/workflow";

describe("后台运营工作流", () => {
  it("允许从待审核进入已上架，并拒绝从已上架退回草稿", () => {
    expect(() => assertListingStatusTransition("pending_review", "published")).not.toThrow();
    expect(() => assertListingStatusTransition("published", "draft")).toThrow("不允许的房源状态流转");
  });

  it("构造操作日志时必须保留操作者、目标、前后状态、原因和时间", () => {
    const entry = buildAuditLogEntry({
      operator: "运营 A",
      targetType: "listing",
      targetId: "listing-001",
      action: "listing_status_change",
      before: { listingStatus: "pending_review" },
      after: { listingStatus: "published" },
      reason: "材料齐全，授权有效",
      createdAt: "2026-05-24T10:00:00.000Z"
    });

    expect(entry).toMatchObject({
      operator: "运营 A",
      targetType: "listing",
      targetId: "listing-001",
      action: "listing_status_change",
      reason: "材料齐全，授权有效",
      createdAt: "2026-05-24T10:00:00.000Z"
    });
    expect(entry.before).toEqual({ listingStatus: "pending_review" });
    expect(entry.after).toEqual({ listingStatus: "published" });
  });
});
