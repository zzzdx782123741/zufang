// @vitest-environment node

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createRentalStore, type RentalStore } from "@/db/store";

function createTempStore(seed = false): { store: RentalStore; dir: string } {
  const dir = mkdtempSync(join(tmpdir(), "zufang-store-"));
  const store = createRentalStore({ databasePath: join(dir, "test.sqlite"), seed });
  store.initialize();
  return { store, dir };
}

const stores: Array<{ store: RentalStore; dir: string }> = [];

afterEach(() => {
  while (stores.length > 0) {
    const current = stores.pop();
    if (!current) {
      continue;
    }
    current.store.close();
    rmSync(current.dir, { recursive: true, force: true });
  }
});

describe("SQLite 运营数据层", () => {
  it("首次初始化时可以写入 seed 房源", () => {
    const current = createTempStore(true);
    stores.push(current);

    expect(current.store.getListings()).toHaveLength(3);
  });

  it("创建房源提交时默认进入待审核，并记录创建日志", () => {
    const current = createTempStore(false);
    stores.push(current);

    const listing = current.store.createListingSubmission({
      listingType: "monthly_transition",
      title: "望京空置期过渡月租测试房源",
      district: "朝阳",
      locationHint: "望京 SOHO 周边",
      publisherType: "rental_company",
      publisherName: "测试租赁企业",
      contactName: "张三",
      contactMethod: "13800000000",
      monthlyRent: 6200,
      depositAmount: 6200,
      paymentSchedule: "押一付一",
      serviceFee: "成交后向供给方收取服务费",
      utilityFeeRule: "商水商电",
      managementFee: "300 元/月",
      otherFees: "退租保洁 150 元",
      minimumLeaseDays: 30,
      availableFrom: "2026-06-01",
      riskNotes: ["转长租价格需另行确认"],
      reason: "表单提交"
    });

    expect(listing.listingStatus).toBe("pending_review");
    expect(listing.verificationLevel).toBe("L0");
    expect(current.store.getAuditLogs({ targetId: listing.id })).toEqual([
      expect.objectContaining({
        targetType: "listing",
        targetId: listing.id,
        action: "listing_created",
        operator: "系统",
        reason: "表单提交"
      })
    ]);
  });

  it("拒绝 30 天以下的过渡月租提交", () => {
    const current = createTempStore(false);
    stores.push(current);

    expect(() =>
      current.store.createListingSubmission({
        listingType: "monthly_transition",
        title: "7 天短租房源",
        district: "朝阳",
        locationHint: "测试位置",
        publisherType: "rental_company",
        publisherName: "测试租赁企业",
        contactName: "张三",
        contactMethod: "13800000000",
        monthlyRent: 6200,
        depositAmount: 6200,
        paymentSchedule: "押一付一",
        serviceFee: "无",
        utilityFeeRule: "商水商电",
        managementFee: "无",
        otherFees: "无",
        minimumLeaseDays: 7,
        availableFrom: "2026-06-01",
        riskNotes: [],
        reason: "表单提交"
      })
    ).toThrow("过渡月租最短租期不得低于 30 天");
  });

  it("后台修改房源状态时会更新房源并追加日志", () => {
    const current = createTempStore(false);
    stores.push(current);

    const listing = current.store.createListingSubmission({
      listingType: "sublet",
      title: "回龙观个人转租测试房源",
      district: "昌平",
      locationHint: "回龙观地铁站附近",
      publisherType: "current_tenant",
      publisherName: "个人转租人",
      contactName: "李四",
      contactMethod: "13900000000",
      monthlyRent: 3600,
      depositAmount: 3600,
      paymentSchedule: "押一付一",
      serviceFee: "平台不收求租者服务费",
      utilityFeeRule: "民水民电",
      managementFee: "无",
      otherFees: "宽带均摊",
      minimumLeaseDays: 90,
      availableFrom: "2026-06-05",
      subletPermissionStatus: "granted",
      riskNotes: ["需确认室友同意"],
      reason: "表单提交"
    });

    const updated = current.store.updateListingStatus({
      listingId: listing.id,
      status: "published",
      operator: "运营 A",
      reason: "材料齐全，授权有效"
    });

    expect(updated.listingStatus).toBe("published");
    expect(current.store.getAuditLogs({ targetId: listing.id }).map((log) => log.action)).toEqual([
      "listing_created",
      "listing_status_change"
    ]);
  });

  it("创建求租意向时默认进入新线索并关联房源", () => {
    const current = createTempStore(false);
    stores.push(current);

    const listing = current.store.createListingSubmission({
      listingType: "village_apartment",
      title: "亦庄公寓测试房源",
      district: "大兴",
      locationHint: "经海路周边",
      publisherType: "apartment_operator",
      publisherName: "测试公寓",
      contactName: "王五",
      contactMethod: "13700000000",
      monthlyRent: 2800,
      depositAmount: 2800,
      paymentSchedule: "押一付一",
      serviceFee: "无中介费",
      utilityFeeRule: "电费 1.2 元/度，水费 8 元/吨",
      managementFee: "150 元/月",
      otherFees: "网费 80 元/月",
      minimumLeaseDays: 180,
      availableFrom: "2026-06-10",
      riskNotes: ["需现场确认消防通道"],
      reason: "表单提交"
    });

    const lead = current.store.createTenantLead({
      listingId: listing.id,
      name: "求租者 A",
      contactMethod: "13600000000",
      budget: "3000 以内",
      preferredDistrict: "大兴",
      expectedMoveIn: "2026-06-12",
      expectedLease: "6 个月",
      viewingPreference: "周末",
      note: "接受公寓",
      reason: "求租表单提交"
    });

    expect(lead.status).toBe("new");
    expect(lead.listingId).toBe(listing.id);
    expect(current.store.getLeads()).toEqual([
      expect.objectContaining({
        id: lead.id,
        listingTitle: "亦庄公寓测试房源",
        status: "new"
      })
    ]);
  });

  it("后台修改授权状态时会追加操作日志", () => {
    const current = createTempStore(true);
    stores.push(current);

    const authorization = current.store.getAuthorizations()[0];
    const updated = current.store.updateAuthorizationStatus({
      authorizationId: authorization.id,
      status: "revoked",
      operator: "运营 A",
      reason: "发布方撤回公开授权"
    });

    expect(updated.status).toBe("revoked");
    expect(current.store.getAuditLogs({ targetId: authorization.id })).toEqual([
      expect.objectContaining({
        targetType: "authorization",
        action: "authorization_status_change",
        reason: "发布方撤回公开授权"
      })
    ]);
  });

  it("后台修改投诉状态时会追加操作日志", () => {
    const current = createTempStore(true);
    stores.push(current);

    const complaint = current.store.getComplaints()[0];
    const updated = current.store.updateComplaintStatus({
      complaintId: complaint.id,
      status: "已结案",
      operator: "运营 B",
      reason: "已人工核实并同步下架风险房源"
    });

    expect(updated.status).toBe("已结案");
    expect(current.store.getAuditLogs({ targetId: complaint.id })).toEqual([
      expect.objectContaining({
        targetType: "complaint",
        action: "complaint_status_change",
        reason: "已人工核实并同步下架风险房源"
      })
    ]);
  });
});
