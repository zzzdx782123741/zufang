"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getRentalStore } from "@/db/store";
import type { AuthorizationStatus, LeadStatus, ListingStatus, ListingType, PublisherType, SubletPermissionStatus, VerificationLevel } from "@/domain/types";

export async function submitSubletListingAction(formData: FormData) {
  const listing = createListingFromForm(formData, {
    listingType: "sublet",
    publisherType: "current_tenant",
    fallbackTitle: "个人转租待审核房源",
    subletPermissionStatus: checkbox(formData, "subletPermissionGranted") ? "granted" : "missing"
  });

  revalidateRentalPaths();
  redirect(`/submit/success?type=listing&id=${listing.id}`);
}

export async function submitMonthlyTransitionListingAction(formData: FormData) {
  const listing = createListingFromForm(formData, {
    listingType: "monthly_transition",
    publisherType: "rental_company",
    fallbackTitle: "空置期过渡月租待审核房源",
    subletPermissionStatus: "not_applicable"
  });

  revalidateRentalPaths();
  redirect(`/submit/success?type=listing&id=${listing.id}`);
}

export async function submitVillageApartmentListingAction(formData: FormData) {
  const publisherType = (text(formData, "publisherType", "apartment_operator") || "apartment_operator") as PublisherType;
  const listing = createListingFromForm(formData, {
    listingType: "village_apartment",
    publisherType,
    fallbackTitle: "城中村/公寓待审核房源",
    subletPermissionStatus: "not_applicable"
  });

  revalidateRentalPaths();
  redirect(`/submit/success?type=listing&id=${listing.id}`);
}

export async function submitTenantLeadAction(formData: FormData) {
  const lead = getRentalStore().createTenantLead({
    listingId: text(formData, "listingId", ""),
    name: text(formData, "name", "求租者"),
    contactMethod: text(formData, "contactMethod", "未填写"),
    budget: text(formData, "budget", "未填写"),
    preferredDistrict: text(formData, "preferredDistrict", "未填写"),
    expectedMoveIn: text(formData, "expectedMoveIn", "待确认"),
    expectedLease: text(formData, "expectedLease", "待确认"),
    viewingPreference: text(formData, "viewingPreference", "待确认"),
    note: text(formData, "note", ""),
    reason: "求租表单提交"
  });

  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  redirect(`/submit/success?type=lead&id=${lead.id}`);
}

export async function updateListingReviewAction(formData: FormData) {
  const listingId = text(formData, "listingId", "");
  getRentalStore().updateListingReview({
    listingId,
    listingStatus: optionalText(formData, "listingStatus") as ListingStatus | undefined,
    authorizationStatus: optionalText(formData, "authorizationStatus") as AuthorizationStatus | undefined,
    verificationLevel: optionalText(formData, "verificationLevel") as VerificationLevel | undefined,
    operator: text(formData, "operator", "运营"),
    reason: text(formData, "reason", "后台人工审核")
  });

  revalidateRentalPaths();
  redirect("/admin/reviews");
}

export async function updateLeadStatusAction(formData: FormData) {
  getRentalStore().updateLeadStatus({
    leadId: text(formData, "leadId", ""),
    status: text(formData, "status", "contacted") as LeadStatus,
    operator: text(formData, "operator", "运营"),
    reason: text(formData, "reason", "后台人工跟进")
  });

  revalidatePath("/admin/leads");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  redirect("/admin/leads");
}

export async function updateAuthorizationStatusAction(formData: FormData) {
  getRentalStore().updateAuthorizationStatus({
    authorizationId: text(formData, "authorizationId", ""),
    status: text(formData, "status", "pending") as AuthorizationStatus,
    operator: text(formData, "operator", "运营"),
    reason: text(formData, "reason", "后台人工处理授权")
  });

  revalidatePath("/admin/authorizations");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  redirect("/admin/authorizations");
}

export async function updateComplaintStatusAction(formData: FormData) {
  getRentalStore().updateComplaintStatus({
    complaintId: text(formData, "complaintId", ""),
    status: text(formData, "status", "处理中"),
    operator: text(formData, "operator", "运营"),
    reason: text(formData, "reason", "后台人工处理投诉")
  });

  revalidatePath("/admin/complaints");
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  redirect("/admin/complaints");
}

function createListingFromForm(
  formData: FormData,
  options: {
    listingType: ListingType;
    publisherType: PublisherType;
    fallbackTitle: string;
    subletPermissionStatus: SubletPermissionStatus;
  }
) {
  const district = text(formData, "district", "北京");
  const locationHint = text(formData, "locationHint", "待补充位置");
  const roomType = text(formData, "roomType", "");
  const title = text(formData, "title", `${district}${roomType || "房源"}-${options.fallbackTitle}`);

  return getRentalStore().createListingSubmission({
    listingType: options.listingType,
    title,
    district,
    locationHint,
    publisherType: options.publisherType,
    publisherName: text(formData, "publisherName", title),
    contactName: text(formData, "contactName", "未填写"),
    contactMethod: text(formData, "contactMethod", "未填写"),
    monthlyRent: numberValue(formData, "monthlyRent"),
    depositAmount: numberValue(formData, "depositAmount"),
    paymentSchedule: text(formData, "paymentSchedule", "待确认"),
    serviceFee: text(formData, "serviceFee", "待确认"),
    utilityFeeRule: text(formData, "utilityFeeRule", "待确认"),
    managementFee: text(formData, "managementFee", "待确认"),
    otherFees: text(formData, "otherFees", "无"),
    minimumLeaseDays: numberValue(formData, "minimumLeaseDays", options.listingType === "monthly_transition" ? 30 : 90),
    availableFrom: text(formData, "availableFrom", "待确认"),
    riskNotes: riskNotes(formData),
    authorizationStatus: checkbox(formData, "publicAuthorization") ? "pending" : "pending",
    subletPermissionStatus: options.subletPermissionStatus,
    sourceChannel: "platform_form",
    reason: "房源表单提交"
  });
}

function text(formData: FormData, key: string, fallback: string): string {
  const value = formData.get(key);
  if (typeof value !== "string") {
    return fallback;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function optionalText(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }
  return value.trim();
}

function numberValue(formData: FormData, key: string, fallback = 0): number {
  const value = Number(text(formData, key, `${fallback}`));
  return Number.isFinite(value) ? value : fallback;
}

function checkbox(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true" || formData.get(key) === "granted";
}

function riskNotes(formData: FormData): string[] {
  const raw = text(formData, "riskNotes", "");
  const notes = raw
    .split(/\n|；|;/)
    .map((item) => item.trim())
    .filter(Boolean);

  return notes.length > 0 ? notes : ["运营需复核费用、授权和可租状态"];
}

function revalidateRentalPaths(): void {
  for (const path of ["/", "/listings", "/admin", "/admin/reviews", "/admin/listings", "/admin/publishers", "/admin/authorizations", "/admin/reports"]) {
    revalidatePath(path);
  }
}
