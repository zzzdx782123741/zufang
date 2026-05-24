import type { AutomationAction, Listing, PublicListingSummary, VerificationLevel } from "./types";

export function canDisplayAsVerified(level: VerificationLevel): boolean {
  return level !== "L0";
}

export function shouldRejectListing(listing: Listing): string[] {
  const reasons: string[] = [];

  if (listing.listingType === "monthly_transition" && listing.minimumLeaseDays < 30) {
    reasons.push("过渡月租最短租期不得低于 30 天");
  }

  if (listing.listingType === "sublet" && listing.subletPermissionStatus !== "granted") {
    reasons.push("个人转租必须取得出租方或管理方同意");
  }

  if (listing.authorizationStatus === "revoked" || listing.authorizationStatus === "rejected") {
    reasons.push("未获得有效公开授权");
  }

  return reasons;
}

export function getMissingListingRequirements(listing: Listing): string[] {
  const missing: string[] = [];

  if (listing.listingType === "sublet" && listing.subletPermissionStatus !== "granted") {
    missing.push("出租方或管理方同意转租证明");
  }

  if (listing.authorizationStatus !== "granted" && listing.authorizationStatus !== "not_required") {
    missing.push("公开展示授权");
  }

  if (!listing.utilityFeeRule || !listing.paymentSchedule) {
    missing.push("费用披露");
  }

  return missing;
}

export function getPublicListingSummary(listing: Listing): PublicListingSummary {
  return {
    id: listing.id,
    listingType: listing.listingType,
    title: listing.title,
    district: listing.district,
    locationHint: listing.locationHint,
    publisherType: listing.publisherType,
    monthlyRent: listing.monthlyRent,
    depositAmount: listing.depositAmount,
    paymentSchedule: listing.paymentSchedule,
    minimumLeaseDays: listing.minimumLeaseDays,
    verificationLevel: listing.verificationLevel,
    listingStatus: listing.listingStatus,
    lastStatusCheckedAt: listing.lastStatusCheckedAt,
    riskNotes: listing.riskNotes
  };
}

export function shouldBlockAutomationAction(action: AutomationAction): boolean {
  return ["bulk_external_scrape", "bulk_external_message", "auto_mark_verified", "auto_close_complaint"].includes(action);
}
