import type { AuthorizationStatus, LeadStatus, ListingStatus, ListingType, PublisherType, VerificationLevel } from "./types";

export const listingTypeLabels: Record<ListingType, string> = {
  sublet: "个人转租",
  monthly_transition: "过渡月租",
  village_apartment: "城中村/公寓"
};

export const publisherTypeLabels: Record<PublisherType, string> = {
  current_tenant: "当前承租人",
  landlord: "房东",
  brokerage: "经纪机构",
  rental_company: "住房租赁企业",
  apartment_operator: "公寓运营方"
};

export const listingStatusLabels: Record<ListingStatus, string> = {
  draft: "草稿",
  pending_review: "待审核",
  needs_more_info: "需补材料",
  approved: "已通过",
  published: "已上架",
  downgraded: "已降权",
  expired: "已过期",
  rented: "已成交",
  rejected: "已拒绝",
  removed: "已下架"
};

export const authorizationStatusLabels: Record<AuthorizationStatus, string> = {
  not_required: "无需授权",
  pending: "待授权",
  granted: "已授权",
  expired: "已过期",
  revoked: "已撤销",
  rejected: "已拒绝"
};

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: "新线索",
  contacted: "已联系",
  viewing_scheduled: "已预约看房",
  viewed: "已看房",
  invalid: "无效",
  lost: "未成交",
  won: "已成交",
  complaint: "投诉中"
};

export function verificationLabel(level: VerificationLevel): string {
  return `验真 ${level}`;
}
