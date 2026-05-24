import { describe, expect, it } from "vitest";
import { adminRoutes, publicRoutes, submitRoutes } from "@/domain/navigation";

describe("MVP 路由结构", () => {
  it("公开站点包含 PRD 要求的核心页面", () => {
    expect(publicRoutes.map((route) => route.href)).toEqual(["/", "/listings", "/submit", "/tenant-intent", "/authorization"]);
  });

  it("发布入口必须包含三类房源", () => {
    expect(submitRoutes.map((route) => route.href)).toEqual([
      "/submit/sublet",
      "/submit/monthly-transition",
      "/submit/village-apartment"
    ]);
  });

  it("运营后台包含审核、房源、线索、授权和投诉", () => {
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/reviews");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/listings");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/leads");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/authorizations");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/complaints");
  });
});
