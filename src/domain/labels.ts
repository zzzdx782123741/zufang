import type { ListingType, PublisherType, VerificationLevel } from "./types";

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

export function verificationLabel(level: VerificationLevel): string {
  return `验真 ${level}`;
}
