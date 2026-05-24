import type { AuthorizationStatus, LeadStatus, ListingStatus, VerificationLevel } from "./types";

export type AuditTargetType = "listing" | "lead" | "authorization" | "complaint" | "publisher";

export type AuditAction =
  | "listing_created"
  | "lead_created"
  | "listing_status_change"
  | "listing_review_change"
  | "lead_status_change"
  | "authorization_status_change"
  | "complaint_status_change";

export interface AuditLogEntry {
  id?: string;
  operator: string;
  targetType: AuditTargetType;
  targetId: string;
  action: AuditAction;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  reason: string;
  createdAt: string;
}

interface BuildAuditLogEntryInput {
  operator?: string;
  targetType: AuditTargetType;
  targetId: string;
  action: AuditAction;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  reason?: string;
  createdAt?: string;
}

const allowedListingTransitions: Record<ListingStatus, ListingStatus[]> = {
  draft: ["pending_review", "removed"],
  pending_review: ["needs_more_info", "approved", "published", "rejected", "expired"],
  needs_more_info: ["pending_review", "rejected", "removed", "expired"],
  approved: ["published", "removed", "expired"],
  published: ["downgraded", "removed", "rented", "expired"],
  downgraded: ["published", "removed", "rented", "expired"],
  expired: ["pending_review", "removed"],
  rented: ["removed"],
  rejected: ["pending_review", "removed"],
  removed: []
};

const allowedLeadTransitions: Record<LeadStatus, LeadStatus[]> = {
  new: ["contacted", "invalid", "complaint"],
  contacted: ["viewing_scheduled", "invalid", "lost", "complaint"],
  viewing_scheduled: ["viewed", "lost", "complaint"],
  viewed: ["won", "lost", "complaint"],
  invalid: [],
  lost: [],
  won: ["complaint"],
  complaint: ["lost", "won"]
};

export function assertListingStatusTransition(from: ListingStatus, to: ListingStatus): void {
  if (from === to) {
    return;
  }

  if (!allowedListingTransitions[from]?.includes(to)) {
    throw new Error(`不允许的房源状态流转：${from} -> ${to}`);
  }
}

export function assertLeadStatusTransition(from: LeadStatus, to: LeadStatus): void {
  if (from === to) {
    return;
  }

  if (!allowedLeadTransitions[from]?.includes(to)) {
    throw new Error(`不允许的线索状态流转：${from} -> ${to}`);
  }
}

export function buildAuditLogEntry(input: BuildAuditLogEntryInput): AuditLogEntry {
  return {
    operator: input.operator?.trim() || "系统",
    targetType: input.targetType,
    targetId: input.targetId,
    action: input.action,
    before: input.before ?? null,
    after: input.after ?? null,
    // 操作原因是后续复盘争议、投诉和线索质量的最低证据，不能省略成空值。
    reason: input.reason?.trim() || "未填写原因",
    createdAt: input.createdAt ?? new Date().toISOString()
  };
}

export function buildListingReviewPatch(input: {
  listingStatus?: ListingStatus;
  authorizationStatus?: AuthorizationStatus;
  verificationLevel?: VerificationLevel;
}) {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
}
