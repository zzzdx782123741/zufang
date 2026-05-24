import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { listings as seedListings } from "@/domain/fixtures";
import { shouldRejectListing } from "@/domain/rules";
import type {
  AuthorizationStatus,
  LeadStatus,
  Listing,
  ListingStatus,
  ListingType,
  PublisherType,
  SubletPermissionStatus,
  VerificationLevel
} from "@/domain/types";
import {
  assertLeadStatusTransition,
  assertListingStatusTransition,
  buildAuditLogEntry,
  type AuditAction,
  type AuditLogEntry,
  type AuditTargetType
} from "@/domain/workflow";

type SqliteDatabaseSync = import("node:sqlite").DatabaseSync;

const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as {
  DatabaseSync: new (path: string) => SqliteDatabaseSync;
};

export interface PublisherRecord {
  id: string;
  publisherType: PublisherType;
  publisherName: string;
  contactName: string;
  contactMethod: string;
  sourceChannel: string;
  riskFlag: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadRecord {
  id: string;
  listingId: string | null;
  listingTitle: string;
  name: string;
  contactMethod: string;
  budget: string;
  preferredDistrict: string;
  expectedMoveIn: string;
  expectedLease: string;
  viewingPreference: string;
  note: string;
  status: LeadStatus;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthorizationRecord {
  id: string;
  publisherId: string | null;
  listingId: string;
  scope: string;
  source: string;
  expiresAt: string;
  status: AuthorizationStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintRecord {
  id: string;
  listingId: string;
  publisherId: string | null;
  complaintType: string;
  status: string;
  severity: string;
  owner: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateListingSubmissionInput {
  listingType: ListingType;
  title: string;
  district: string;
  locationHint: string;
  publisherType: PublisherType;
  publisherName: string;
  contactName: string;
  contactMethod: string;
  monthlyRent: number;
  depositAmount: number;
  paymentSchedule: string;
  serviceFee: string;
  utilityFeeRule: string;
  managementFee: string;
  otherFees: string;
  minimumLeaseDays: number;
  availableFrom: string;
  riskNotes: string[];
  authorizationEvidenceUrl?: string;
  authorizationStatus?: AuthorizationStatus;
  subletPermissionStatus?: SubletPermissionStatus;
  sourceChannel?: string;
  reason?: string;
}

export interface CreateTenantLeadInput {
  listingId?: string | null;
  name: string;
  contactMethod: string;
  budget: string;
  preferredDistrict: string;
  expectedMoveIn: string;
  expectedLease: string;
  viewingPreference: string;
  note: string;
  reason?: string;
}

export interface UpdateListingStatusInput {
  listingId: string;
  status: ListingStatus;
  operator: string;
  reason: string;
}

export interface UpdateListingReviewInput {
  listingId: string;
  listingStatus?: ListingStatus;
  authorizationStatus?: AuthorizationStatus;
  verificationLevel?: VerificationLevel;
  operator: string;
  reason: string;
}

export interface UpdateLeadStatusInput {
  leadId: string;
  status: LeadStatus;
  operator: string;
  reason: string;
}

export interface UpdateAuthorizationStatusInput {
  authorizationId: string;
  status: AuthorizationStatus;
  operator: string;
  reason: string;
}

export interface UpdateComplaintStatusInput {
  complaintId: string;
  status: string;
  operator: string;
  reason: string;
}

export interface RentalStoreOptions {
  databasePath?: string;
  seed?: boolean;
}

export interface RentalStore {
  initialize(): void;
  close(): void;
  getListings(options?: { includeHidden?: boolean }): Listing[];
  getListingById(id: string): Listing | null;
  createListingSubmission(input: CreateListingSubmissionInput): Listing;
  updateListingStatus(input: UpdateListingStatusInput): Listing;
  updateListingReview(input: UpdateListingReviewInput): Listing;
  getLeads(): LeadRecord[];
  createTenantLead(input: CreateTenantLeadInput): LeadRecord;
  updateLeadStatus(input: UpdateLeadStatusInput): LeadRecord;
  getPublishers(): PublisherRecord[];
  getAuthorizations(): AuthorizationRecord[];
  updateAuthorizationStatus(input: UpdateAuthorizationStatusInput): AuthorizationRecord;
  getComplaints(): ComplaintRecord[];
  updateComplaintStatus(input: UpdateComplaintStatusInput): ComplaintRecord;
  getAuditLogs(filter?: { targetId?: string; limit?: number }): AuditLogEntry[];
  getOverviewMetrics(): Array<[string, string]>;
}

const DEFAULT_DB_PATH = join(process.cwd(), ".data", "zufang.sqlite");

export function createRentalStore(options: RentalStoreOptions = {}): RentalStore {
  return new SqliteRentalStore(options.databasePath ?? DEFAULT_DB_PATH, options.seed ?? true);
}

let sharedStore: RentalStore | null = null;

export function getRentalStore(): RentalStore {
  if (!sharedStore) {
    sharedStore = createRentalStore();
    sharedStore.initialize();
  }
  return sharedStore;
}

class SqliteRentalStore implements RentalStore {
  private db: SqliteDatabaseSync | null = null;

  constructor(
    private readonly databasePath: string,
    private readonly seed: boolean
  ) {}

  initialize(): void {
    if (this.db) {
      return;
    }

    mkdirSync(dirname(this.databasePath), { recursive: true });
    this.db = new DatabaseSync(this.databasePath);
    this.db.exec("PRAGMA foreign_keys = ON");
    this.createSchema();

    if (this.seed) {
      this.seedInitialData();
    }
  }

  close(): void {
    this.db?.close();
    this.db = null;
  }

  getListings(options: { includeHidden?: boolean } = {}): Listing[] {
    const db = this.requireDb();
    const where = options.includeHidden ? "" : "WHERE listing_status = 'published' AND authorization_status = 'granted'";
    return db.prepare(`SELECT * FROM listings ${where} ORDER BY updated_at DESC`).all().map(mapListingRow);
  }

  getListingById(id: string): Listing | null {
    const row = this.requireDb().prepare("SELECT * FROM listings WHERE id = ?").get(id);
    return row ? mapListingRow(row) : null;
  }

  createListingSubmission(input: CreateListingSubmissionInput): Listing {
    const db = this.requireDb();
    const now = new Date().toISOString();
    const publisherId = this.upsertPublisher(input, now);
    const id = createId("listing");
    const listing: Listing = {
      id,
      listingType: input.listingType,
      title: input.title.trim(),
      district: input.district.trim(),
      locationHint: input.locationHint.trim(),
      publisherType: input.publisherType,
      monthlyRent: toNumber(input.monthlyRent),
      depositAmount: toNumber(input.depositAmount),
      paymentSchedule: input.paymentSchedule.trim(),
      serviceFee: input.serviceFee.trim(),
      utilityFeeRule: input.utilityFeeRule.trim(),
      managementFee: input.managementFee.trim(),
      otherFees: input.otherFees.trim(),
      minimumLeaseDays: toNumber(input.minimumLeaseDays),
      availableFrom: input.availableFrom.trim(),
      verificationLevel: "L0",
      listingStatus: "pending_review",
      authorizationStatus: input.authorizationStatus ?? "pending",
      subletPermissionStatus: input.subletPermissionStatus ?? defaultSubletPermission(input.listingType),
      lastStatusCheckedAt: now,
      riskNotes: input.riskNotes,
      authorizedImages: ["/images/listing-placeholder.svg"],
      contactMethod: input.contactMethod.trim(),
      authorizationEvidenceUrl: input.authorizationEvidenceUrl
    };

    const rejectionReasons = shouldRejectListing(listing);
    if (rejectionReasons.length > 0) {
      throw new Error(rejectionReasons.join("；"));
    }

    db.prepare(
      `INSERT INTO listings (
        id, publisher_id, listing_type, title, district, location_hint, publisher_type,
        monthly_rent, deposit_amount, payment_schedule, service_fee, utility_fee_rule,
        management_fee, other_fees, minimum_lease_days, available_from, verification_level,
        listing_status, authorization_status, sublet_permission_status, last_status_checked_at,
        risk_notes_json, authorized_images_json, contact_method, authorization_evidence_url,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      listing.id,
      publisherId,
      listing.listingType,
      listing.title,
      listing.district,
      listing.locationHint,
      listing.publisherType,
      listing.monthlyRent,
      listing.depositAmount,
      listing.paymentSchedule,
      listing.serviceFee,
      listing.utilityFeeRule,
      listing.managementFee,
      listing.otherFees,
      listing.minimumLeaseDays,
      listing.availableFrom,
      listing.verificationLevel,
      listing.listingStatus,
      listing.authorizationStatus,
      listing.subletPermissionStatus,
      listing.lastStatusCheckedAt,
      JSON.stringify(listing.riskNotes),
      JSON.stringify(listing.authorizedImages),
      listing.contactMethod,
      listing.authorizationEvidenceUrl ?? null,
      now,
      now
    );

    this.appendAuditLog({
      targetType: "listing",
      targetId: listing.id,
      action: "listing_created",
      after: {
        listingStatus: listing.listingStatus,
        verificationLevel: listing.verificationLevel,
        authorizationStatus: listing.authorizationStatus
      },
      reason: input.reason ?? "表单提交",
      createdAt: now
    });

    return listing;
  }

  updateListingStatus(input: UpdateListingStatusInput): Listing {
    return this.updateListingReview({
      listingId: input.listingId,
      listingStatus: input.status,
      operator: input.operator,
      reason: input.reason
    });
  }

  updateListingReview(input: UpdateListingReviewInput): Listing {
    const db = this.requireDb();
    const before = this.requireListing(input.listingId);
    const nextStatus = input.listingStatus ?? before.listingStatus;

    assertListingStatusTransition(before.listingStatus, nextStatus);

    const nextAuthorizationStatus = input.authorizationStatus ?? before.authorizationStatus;
    const nextVerificationLevel = input.verificationLevel ?? before.verificationLevel;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE listings
       SET listing_status = ?, authorization_status = ?, verification_level = ?, last_status_checked_at = ?, updated_at = ?
       WHERE id = ?`
    ).run(nextStatus, nextAuthorizationStatus, nextVerificationLevel, now, now, input.listingId);

    this.appendAuditLog({
      operator: input.operator,
      targetType: "listing",
      targetId: input.listingId,
      action: input.listingStatus && input.listingStatus !== before.listingStatus ? "listing_status_change" : "listing_review_change",
      before: {
        listingStatus: before.listingStatus,
        authorizationStatus: before.authorizationStatus,
        verificationLevel: before.verificationLevel
      },
      after: {
        listingStatus: nextStatus,
        authorizationStatus: nextAuthorizationStatus,
        verificationLevel: nextVerificationLevel
      },
      reason: input.reason,
      createdAt: now
    });

    return this.requireListing(input.listingId);
  }

  getLeads(): LeadRecord[] {
    return this.requireDb()
      .prepare(
        `SELECT leads.*, COALESCE(listings.title, '未关联房源') AS listing_title
         FROM leads
         LEFT JOIN listings ON listings.id = leads.listing_id
         ORDER BY leads.updated_at DESC`
      )
      .all()
      .map(mapLeadRow);
  }

  createTenantLead(input: CreateTenantLeadInput): LeadRecord {
    const db = this.requireDb();
    const now = new Date().toISOString();
    const id = createId("lead");
    const listingId = input.listingId?.trim() || null;

    db.prepare(
      `INSERT INTO leads (
        id, listing_id, name, contact_method, budget, preferred_district,
        expected_move_in, expected_lease, viewing_preference, note, status, owner, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      listingId,
      input.name.trim(),
      input.contactMethod.trim(),
      input.budget.trim(),
      input.preferredDistrict.trim(),
      input.expectedMoveIn.trim(),
      input.expectedLease.trim(),
      input.viewingPreference.trim(),
      input.note.trim(),
      "new",
      "待分配",
      now,
      now
    );

    this.appendAuditLog({
      targetType: "lead",
      targetId: id,
      action: "lead_created",
      after: { status: "new", listingId },
      reason: input.reason ?? "求租表单提交",
      createdAt: now
    });

    return this.requireLead(id);
  }

  updateLeadStatus(input: UpdateLeadStatusInput): LeadRecord {
    const before = this.requireLead(input.leadId);
    assertLeadStatusTransition(before.status, input.status);

    const now = new Date().toISOString();
    this.requireDb()
      .prepare("UPDATE leads SET status = ?, note = ?, owner = ?, updated_at = ? WHERE id = ?")
      .run(input.status, input.reason.trim(), input.operator.trim(), now, input.leadId);

    this.appendAuditLog({
      operator: input.operator,
      targetType: "lead",
      targetId: input.leadId,
      action: "lead_status_change",
      before: { status: before.status, note: before.note },
      after: { status: input.status, note: input.reason },
      reason: input.reason,
      createdAt: now
    });

    return this.requireLead(input.leadId);
  }

  getPublishers(): PublisherRecord[] {
    return this.requireDb().prepare("SELECT * FROM publishers ORDER BY updated_at DESC").all().map(mapPublisherRow);
  }

  getAuthorizations(): AuthorizationRecord[] {
    return this.requireDb().prepare("SELECT * FROM authorizations ORDER BY updated_at DESC").all().map(mapAuthorizationRow);
  }

  updateAuthorizationStatus(input: UpdateAuthorizationStatusInput): AuthorizationRecord {
    const before = this.requireAuthorization(input.authorizationId);
    const now = new Date().toISOString();

    this.requireDb()
      .prepare("UPDATE authorizations SET status = ?, note = ?, updated_at = ? WHERE id = ?")
      .run(input.status, input.reason.trim(), now, input.authorizationId);

    this.appendAuditLog({
      operator: input.operator,
      targetType: "authorization",
      targetId: input.authorizationId,
      action: "authorization_status_change",
      before: { status: before.status, note: before.note },
      after: { status: input.status, note: input.reason },
      reason: input.reason,
      createdAt: now
    });

    return this.requireAuthorization(input.authorizationId);
  }

  getComplaints(): ComplaintRecord[] {
    return this.requireDb().prepare("SELECT * FROM complaints ORDER BY updated_at DESC").all().map(mapComplaintRow);
  }

  updateComplaintStatus(input: UpdateComplaintStatusInput): ComplaintRecord {
    const before = this.requireComplaint(input.complaintId);
    const now = new Date().toISOString();

    this.requireDb()
      .prepare("UPDATE complaints SET status = ?, note = ?, owner = ?, updated_at = ? WHERE id = ?")
      .run(input.status.trim(), input.reason.trim(), input.operator.trim(), now, input.complaintId);

    this.appendAuditLog({
      operator: input.operator,
      targetType: "complaint",
      targetId: input.complaintId,
      action: "complaint_status_change",
      before: { status: before.status, note: before.note },
      after: { status: input.status, note: input.reason },
      reason: input.reason,
      createdAt: now
    });

    return this.requireComplaint(input.complaintId);
  }

  getAuditLogs(filter: { targetId?: string; limit?: number } = {}): AuditLogEntry[] {
    const limit = filter.limit ?? 100;
    const rows = filter.targetId
      ? this.requireDb()
          .prepare("SELECT * FROM audit_logs WHERE target_id = ? ORDER BY created_at ASC LIMIT ?")
          .all(filter.targetId, limit)
      : this.requireDb().prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?").all(limit);

    return rows.map(mapAuditLogRow);
  }

  getOverviewMetrics(): Array<[string, string]> {
    const db = this.requireDb();
    const listingCount = count(db, "SELECT COUNT(*) AS count FROM listings");
    const pendingCount = count(db, "SELECT COUNT(*) AS count FROM listings WHERE listing_status = 'pending_review'");
    const publishedCount = count(db, "SELECT COUNT(*) AS count FROM listings WHERE listing_status = 'published'");
    const leadCount = count(db, "SELECT COUNT(*) AS count FROM leads");
    const newLeadCount = count(db, "SELECT COUNT(*) AS count FROM leads WHERE status = 'new'");
    const wonLeadCount = count(db, "SELECT COUNT(*) AS count FROM leads WHERE status = 'won'");
    const complaintCount = count(db, "SELECT COUNT(*) AS count FROM complaints WHERE status NOT IN ('closed', '已结案')");

    return [
      ["房源总数", `${listingCount}`],
      ["待审核", `${pendingCount}`],
      ["已上架", `${publishedCount}`],
      ["线索总数", `${leadCount}`],
      ["新线索", `${newLeadCount}`],
      ["成交", `${wonLeadCount}`],
      ["投诉中", `${complaintCount}`]
    ];
  }

  private createSchema(): void {
    this.requireDb().exec(`
      CREATE TABLE IF NOT EXISTS publishers (
        id TEXT PRIMARY KEY,
        publisher_type TEXT NOT NULL,
        publisher_name TEXT NOT NULL,
        contact_name TEXT NOT NULL,
        contact_method TEXT NOT NULL,
        source_channel TEXT NOT NULL,
        risk_flag TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE (publisher_type, contact_method)
      );

      CREATE TABLE IF NOT EXISTS listings (
        id TEXT PRIMARY KEY,
        publisher_id TEXT,
        listing_type TEXT NOT NULL,
        title TEXT NOT NULL,
        district TEXT NOT NULL,
        location_hint TEXT NOT NULL,
        publisher_type TEXT NOT NULL,
        monthly_rent INTEGER NOT NULL,
        deposit_amount INTEGER NOT NULL,
        payment_schedule TEXT NOT NULL,
        service_fee TEXT NOT NULL,
        utility_fee_rule TEXT NOT NULL,
        management_fee TEXT NOT NULL,
        other_fees TEXT NOT NULL,
        minimum_lease_days INTEGER NOT NULL,
        available_from TEXT NOT NULL,
        verification_level TEXT NOT NULL,
        listing_status TEXT NOT NULL,
        authorization_status TEXT NOT NULL,
        sublet_permission_status TEXT NOT NULL,
        last_status_checked_at TEXT NOT NULL,
        risk_notes_json TEXT NOT NULL,
        authorized_images_json TEXT NOT NULL,
        contact_method TEXT NOT NULL,
        authorization_evidence_url TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (publisher_id) REFERENCES publishers(id)
      );

      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        listing_id TEXT,
        name TEXT NOT NULL,
        contact_method TEXT NOT NULL,
        budget TEXT NOT NULL,
        preferred_district TEXT NOT NULL,
        expected_move_in TEXT NOT NULL,
        expected_lease TEXT NOT NULL,
        viewing_preference TEXT NOT NULL,
        note TEXT NOT NULL,
        status TEXT NOT NULL,
        owner TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (listing_id) REFERENCES listings(id)
      );

      CREATE TABLE IF NOT EXISTS authorizations (
        id TEXT PRIMARY KEY,
        publisher_id TEXT,
        listing_id TEXT NOT NULL,
        scope TEXT NOT NULL,
        source TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        status TEXT NOT NULL,
        note TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (publisher_id) REFERENCES publishers(id),
        FOREIGN KEY (listing_id) REFERENCES listings(id)
      );

      CREATE TABLE IF NOT EXISTS complaints (
        id TEXT PRIMARY KEY,
        listing_id TEXT NOT NULL,
        publisher_id TEXT,
        complaint_type TEXT NOT NULL,
        status TEXT NOT NULL,
        severity TEXT NOT NULL,
        owner TEXT NOT NULL,
        note TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (publisher_id) REFERENCES publishers(id),
        FOREIGN KEY (listing_id) REFERENCES listings(id)
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        operator TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        action TEXT NOT NULL,
        before_json TEXT,
        after_json TEXT,
        reason TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  private seedInitialData(): void {
    const db = this.requireDb();
    const existing = count(db, "SELECT COUNT(*) AS count FROM listings");
    if (existing > 0) {
      return;
    }

    const now = new Date().toISOString();
    for (const listing of seedListings) {
      const publisherId = this.upsertPublisher(
        {
          publisherType: listing.publisherType,
          publisherName: `${listing.publisherType}-${listing.district}`,
          contactName: "演示发布方",
          contactMethod: listing.contactMethod,
          sourceChannel: "seed"
        },
        now
      );

      db.prepare(
        `INSERT INTO listings (
          id, publisher_id, listing_type, title, district, location_hint, publisher_type,
          monthly_rent, deposit_amount, payment_schedule, service_fee, utility_fee_rule,
          management_fee, other_fees, minimum_lease_days, available_from, verification_level,
          listing_status, authorization_status, sublet_permission_status, last_status_checked_at,
          risk_notes_json, authorized_images_json, contact_method, authorization_evidence_url,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        listing.id,
        publisherId,
        listing.listingType,
        listing.title,
        listing.district,
        listing.locationHint,
        listing.publisherType,
        listing.monthlyRent,
        listing.depositAmount,
        listing.paymentSchedule,
        listing.serviceFee,
        listing.utilityFeeRule,
        listing.managementFee,
        listing.otherFees,
        listing.minimumLeaseDays,
        listing.availableFrom,
        listing.verificationLevel,
        listing.listingStatus,
        listing.authorizationStatus,
        listing.subletPermissionStatus,
        listing.lastStatusCheckedAt,
        JSON.stringify(listing.riskNotes),
        JSON.stringify(listing.authorizedImages),
        listing.contactMethod,
        listing.authorizationEvidenceUrl ?? null,
        now,
        now
      );

      db.prepare(
        `INSERT INTO authorizations (
          id, publisher_id, listing_id, scope, source, expires_at, status, note, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        createId("auth"),
        publisherId,
        listing.id,
        "房源公开展示",
        "seed",
        "2026-06-30",
        listing.authorizationStatus,
        "演示授权记录",
        now,
        now
      );
    }

    const firstListing = seedListings[0];
    const secondListing = seedListings[1];
    db.prepare(
      `INSERT INTO leads (
        id, listing_id, name, contact_method, budget, preferred_district,
        expected_move_in, expected_lease, viewing_preference, note, status, owner, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "lead-seed-001",
      firstListing.id,
      "演示求租者",
      "hidden-lead-001",
      "3500-4000",
      firstListing.district,
      "2026-06-01",
      "3 个月",
      "周末",
      "希望优先看个人转租",
      "viewing_scheduled",
      "运营 A",
      now,
      now
    );

    const publisherId = db.prepare("SELECT publisher_id FROM listings WHERE id = ?").get(secondListing.id) as { publisher_id: string };
    db.prepare(
      `INSERT INTO complaints (
        id, listing_id, publisher_id, complaint_type, status, severity, owner, note, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run("cmp-seed-001", secondListing.id, publisherId.publisher_id, "费用不一致", "处理中", "中", "运营 B", "演示投诉记录", now, now);
  }

  private upsertPublisher(
    input: Pick<CreateListingSubmissionInput, "publisherType" | "publisherName" | "contactName" | "contactMethod" | "sourceChannel">,
    now: string
  ): string {
    const db = this.requireDb();
    const existing = db
      .prepare("SELECT id FROM publishers WHERE publisher_type = ? AND contact_method = ?")
      .get(input.publisherType, input.contactMethod.trim()) as { id: string } | undefined;

    if (existing?.id) {
      db.prepare("UPDATE publishers SET publisher_name = ?, contact_name = ?, source_channel = ?, updated_at = ? WHERE id = ?").run(
        input.publisherName.trim(),
        input.contactName.trim(),
        input.sourceChannel ?? "platform_form",
        now,
        existing.id
      );
      return existing.id;
    }

    const id = createId("publisher");
    db.prepare(
      `INSERT INTO publishers (
        id, publisher_type, publisher_name, contact_name, contact_method, source_channel, risk_flag, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      input.publisherType,
      input.publisherName.trim(),
      input.contactName.trim(),
      input.contactMethod.trim(),
      input.sourceChannel ?? "platform_form",
      "normal",
      now,
      now
    );
    return id;
  }

  private appendAuditLog(input: {
    operator?: string;
    targetType: AuditTargetType;
    targetId: string;
    action: AuditAction;
    before?: Record<string, unknown> | null;
    after?: Record<string, unknown> | null;
    reason?: string;
    createdAt?: string;
  }): void {
    const log = buildAuditLogEntry(input);
    this.requireDb()
      .prepare(
        `INSERT INTO audit_logs (
          id, operator, target_type, target_id, action, before_json, after_json, reason, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        createId("log"),
        log.operator,
        log.targetType,
        log.targetId,
        log.action,
        log.before ? JSON.stringify(log.before) : null,
        log.after ? JSON.stringify(log.after) : null,
        log.reason,
        log.createdAt
      );
  }

  private requireListing(id: string): Listing {
    const listing = this.getListingById(id);
    if (!listing) {
      throw new Error(`房源不存在：${id}`);
    }
    return listing;
  }

  private requireLead(id: string): LeadRecord {
    const row = this.requireDb()
      .prepare(
        `SELECT leads.*, COALESCE(listings.title, '未关联房源') AS listing_title
         FROM leads
         LEFT JOIN listings ON listings.id = leads.listing_id
         WHERE leads.id = ?`
      )
      .get(id);

    if (!row) {
      throw new Error(`线索不存在：${id}`);
    }

    return mapLeadRow(row);
  }

  private requireAuthorization(id: string): AuthorizationRecord {
    const row = this.requireDb().prepare("SELECT * FROM authorizations WHERE id = ?").get(id);
    if (!row) {
      throw new Error(`授权记录不存在：${id}`);
    }

    return mapAuthorizationRow(row);
  }

  private requireComplaint(id: string): ComplaintRecord {
    const row = this.requireDb().prepare("SELECT * FROM complaints WHERE id = ?").get(id);
    if (!row) {
      throw new Error(`投诉记录不存在：${id}`);
    }

    return mapComplaintRow(row);
  }

  private requireDb(): SqliteDatabaseSync {
    if (!this.db) {
      throw new Error("数据库尚未初始化");
    }
    return this.db;
  }
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function toNumber(value: number | string): number {
  const numberValue = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function defaultSubletPermission(listingType: ListingType): SubletPermissionStatus {
  return listingType === "sublet" ? "missing" : "not_applicable";
}

function count(db: SqliteDatabaseSync, sql: string): number {
  return (db.prepare(sql).get() as { count: number }).count;
}

function mapListingRow(row: unknown): Listing {
  const value = row as Record<string, unknown>;
  return {
    id: String(value.id),
    listingType: value.listing_type as ListingType,
    title: String(value.title),
    district: String(value.district),
    locationHint: String(value.location_hint),
    publisherType: value.publisher_type as PublisherType,
    monthlyRent: Number(value.monthly_rent),
    depositAmount: Number(value.deposit_amount),
    paymentSchedule: String(value.payment_schedule),
    serviceFee: String(value.service_fee),
    utilityFeeRule: String(value.utility_fee_rule),
    managementFee: String(value.management_fee),
    otherFees: String(value.other_fees),
    minimumLeaseDays: Number(value.minimum_lease_days),
    availableFrom: String(value.available_from),
    verificationLevel: value.verification_level as VerificationLevel,
    listingStatus: value.listing_status as ListingStatus,
    authorizationStatus: value.authorization_status as AuthorizationStatus,
    subletPermissionStatus: value.sublet_permission_status as SubletPermissionStatus,
    lastStatusCheckedAt: String(value.last_status_checked_at),
    riskNotes: parseJsonArray(value.risk_notes_json),
    authorizedImages: parseJsonArray(value.authorized_images_json),
    contactMethod: String(value.contact_method),
    authorizationEvidenceUrl: value.authorization_evidence_url ? String(value.authorization_evidence_url) : undefined
  };
}

function mapPublisherRow(row: unknown): PublisherRecord {
  const value = row as Record<string, unknown>;
  return {
    id: String(value.id),
    publisherType: value.publisher_type as PublisherType,
    publisherName: String(value.publisher_name),
    contactName: String(value.contact_name),
    contactMethod: String(value.contact_method),
    sourceChannel: String(value.source_channel),
    riskFlag: String(value.risk_flag),
    createdAt: String(value.created_at),
    updatedAt: String(value.updated_at)
  };
}

function mapLeadRow(row: unknown): LeadRecord {
  const value = row as Record<string, unknown>;
  return {
    id: String(value.id),
    listingId: value.listing_id ? String(value.listing_id) : null,
    listingTitle: String(value.listing_title),
    name: String(value.name),
    contactMethod: String(value.contact_method),
    budget: String(value.budget),
    preferredDistrict: String(value.preferred_district),
    expectedMoveIn: String(value.expected_move_in),
    expectedLease: String(value.expected_lease),
    viewingPreference: String(value.viewing_preference),
    note: String(value.note),
    status: value.status as LeadStatus,
    owner: String(value.owner),
    createdAt: String(value.created_at),
    updatedAt: String(value.updated_at)
  };
}

function mapAuthorizationRow(row: unknown): AuthorizationRecord {
  const value = row as Record<string, unknown>;
  return {
    id: String(value.id),
    publisherId: value.publisher_id ? String(value.publisher_id) : null,
    listingId: String(value.listing_id),
    scope: String(value.scope),
    source: String(value.source),
    expiresAt: String(value.expires_at),
    status: value.status as AuthorizationStatus,
    note: String(value.note),
    createdAt: String(value.created_at),
    updatedAt: String(value.updated_at)
  };
}

function mapComplaintRow(row: unknown): ComplaintRecord {
  const value = row as Record<string, unknown>;
  return {
    id: String(value.id),
    listingId: String(value.listing_id),
    publisherId: value.publisher_id ? String(value.publisher_id) : null,
    complaintType: String(value.complaint_type),
    status: String(value.status),
    severity: String(value.severity),
    owner: String(value.owner),
    note: String(value.note),
    createdAt: String(value.created_at),
    updatedAt: String(value.updated_at)
  };
}

function mapAuditLogRow(row: unknown): AuditLogEntry {
  const value = row as Record<string, unknown>;
  return {
    id: String(value.id),
    operator: String(value.operator),
    targetType: value.target_type as AuditTargetType,
    targetId: String(value.target_id),
    action: value.action as AuditAction,
    before: parseJsonObject(value.before_json),
    after: parseJsonObject(value.after_json),
    reason: String(value.reason),
    createdAt: String(value.created_at)
  };
}

function parseJsonArray(value: unknown): string[] {
  if (!value) {
    return [];
  }

  const parsed = JSON.parse(String(value));
  return Array.isArray(parsed) ? parsed.map(String) : [];
}

function parseJsonObject(value: unknown): Record<string, unknown> | null {
  if (!value) {
    return null;
  }

  const parsed = JSON.parse(String(value));
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
}
