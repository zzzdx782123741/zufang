export type ListingType = "sublet" | "monthly_transition" | "village_apartment";
export type PublisherType = "current_tenant" | "landlord" | "brokerage" | "rental_company" | "apartment_operator";
export type VerificationLevel = "L0" | "L1" | "L2" | "L3";
export type ListingStatus =
  | "draft"
  | "pending_review"
  | "needs_more_info"
  | "approved"
  | "published"
  | "downgraded"
  | "expired"
  | "rented"
  | "rejected"
  | "removed";
export type AuthorizationStatus = "not_required" | "pending" | "granted" | "expired" | "revoked" | "rejected";
export type SubletPermissionStatus = "not_applicable" | "missing" | "granted";
export type LeadStatus = "new" | "contacted" | "viewing_scheduled" | "viewed" | "invalid" | "lost" | "won" | "complaint";
export type AutomationAction =
  | "daily_ops_report"
  | "missing_materials_check"
  | "status_expiry_check"
  | "draft_outreach_message"
  | "channel_conversion_summary"
  | "bulk_external_scrape"
  | "bulk_external_message"
  | "auto_mark_verified"
  | "auto_close_complaint";

export interface Listing {
  id: string;
  listingType: ListingType;
  title: string;
  district: string;
  locationHint: string;
  publisherType: PublisherType;
  monthlyRent: number;
  depositAmount: number;
  paymentSchedule: string;
  serviceFee: string;
  utilityFeeRule: string;
  managementFee: string;
  otherFees: string;
  minimumLeaseDays: number;
  availableFrom: string;
  verificationLevel: VerificationLevel;
  listingStatus: ListingStatus;
  authorizationStatus: AuthorizationStatus;
  subletPermissionStatus: SubletPermissionStatus;
  lastStatusCheckedAt: string;
  riskNotes: string[];
  authorizedImages: string[];
  contactMethod: string;
  authorizationEvidenceUrl?: string;
}

export interface PublicListingSummary {
  id: string;
  listingType: ListingType;
  title: string;
  district: string;
  locationHint: string;
  publisherType: PublisherType;
  monthlyRent: number;
  depositAmount: number;
  paymentSchedule: string;
  minimumLeaseDays: number;
  verificationLevel: VerificationLevel;
  listingStatus: ListingStatus;
  lastStatusCheckedAt: string;
  riskNotes: string[];
}
