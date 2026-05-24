import type { Listing, ListingType, VerificationLevel } from "./types";

export interface ListingFilterInput {
  district?: string;
  maxRent?: number;
  listingType?: ListingType;
  maxMinimumLeaseDays?: number;
  minVerificationLevel?: VerificationLevel;
}

const verificationRank: Record<VerificationLevel, number> = {
  L0: 0,
  L1: 1,
  L2: 2,
  L3: 3
};

const listingTypes: ListingType[] = ["sublet", "monthly_transition", "village_apartment"];
const verificationLevels: VerificationLevel[] = ["L0", "L1", "L2", "L3"];

export function applyListingFilters(listings: Listing[], filters: ListingFilterInput): Listing[] {
  return listings.filter((listing) => {
    if (filters.district && listing.district !== filters.district) {
      return false;
    }

    if (filters.maxRent !== undefined && listing.monthlyRent > filters.maxRent) {
      return false;
    }

    if (filters.listingType && listing.listingType !== filters.listingType) {
      return false;
    }

    if (filters.maxMinimumLeaseDays !== undefined && listing.minimumLeaseDays > filters.maxMinimumLeaseDays) {
      return false;
    }

    if (
      filters.minVerificationLevel &&
      verificationRank[listing.verificationLevel] < verificationRank[filters.minVerificationLevel]
    ) {
      return false;
    }

    return true;
  });
}

export function parseListingFilters(searchParams: Record<string, string | string[] | undefined>): ListingFilterInput {
  const type = firstValue(searchParams.type);
  const verified = firstValue(searchParams.verified);

  return {
    district: clean(firstValue(searchParams.district)),
    maxRent: numberParam(firstValue(searchParams.maxRent)),
    listingType: listingTypes.includes(type as ListingType) ? (type as ListingType) : undefined,
    maxMinimumLeaseDays: numberParam(firstValue(searchParams.lease)),
    minVerificationLevel: verificationLevels.includes(verified as VerificationLevel) ? (verified as VerificationLevel) : undefined
  };
}

export function hasListingFilters(filters: ListingFilterInput): boolean {
  return Object.values(filters).some((value) => value !== undefined && value !== "");
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function numberParam(value: string | undefined): number | undefined {
  const cleaned = clean(value);
  if (!cleaned) {
    return undefined;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}
