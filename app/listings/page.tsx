import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { ListingCard } from "@/components/ListingCard";
import { SiteHeader } from "@/components/SiteHeader";
import { getRentalStore } from "@/db/store";
import { applyListingFilters, hasListingFilters, parseListingFilters } from "@/domain/listing-filters";
import { listingTypeLabels } from "@/domain/labels";
import type { ListingFilterInput } from "@/domain/listing-filters";
import type { ListingType, VerificationLevel } from "@/domain/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface ListingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const leaseOptions = [
  ["30", "30 天内"],
  ["90", "90 天内"],
  ["180", "180 天内"]
] as const;

const verificationOptions: VerificationLevel[] = ["L1", "L2", "L3"];
const listingTypeOptions: ListingType[] = ["sublet", "monthly_transition", "village_apartment"];

export default async function ListingsPage({ searchParams }: ListingsPageProps) {
  const allListings = getRentalStore().getListings();
  const filters = parseListingFilters(await searchParams);
  const listings = applyListingFilters(allListings, filters);
  const districts = Array.from(new Set(allListings.map((listing) => listing.district))).sort((a, b) => a.localeCompare(b, "zh-CN"));

  return (
    <main className="page">
      <SiteHeader />
      <section className="pageHeader">
        <BackLink href="/">返回首页</BackLink>
        <p className="eyebrow">公开房源</p>
        <h1>找房</h1>
        <p>只展示已授权公开的房源信息。运营会先确认状态，再安排下一步。</p>
      </section>
      <section className="filterPanel" aria-label="筛选">
        <form className="filterForm" method="get">
          <label>
            <span>区域</span>
            <select name="district" defaultValue={filters.district ?? ""}>
              <option value="">全部区域</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>预算上限</span>
            <input defaultValue={filters.maxRent ?? ""} inputMode="numeric" min={0} name="maxRent" placeholder="不限" type="number" />
          </label>
          <label>
            <span>房源类型</span>
            <select name="type" defaultValue={filters.listingType ?? ""}>
              <option value="">全部类型</option>
              {listingTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {listingTypeLabels[type]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>最长起租</span>
            <select name="lease" defaultValue={filters.maxMinimumLeaseDays ?? ""}>
              <option value="">不限</option>
              {leaseOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>最低验真</span>
            <select name="verified" defaultValue={filters.minVerificationLevel ?? ""}>
              <option value="">不限</option>
              {verificationOptions.map((level) => (
                <option key={level} value={level}>
                  {level} 及以上
                </option>
              ))}
            </select>
          </label>
          <div className="filterActions">
            <button className="primaryButton" type="submit">
              筛选
            </button>
            {hasListingFilters(filters) ? (
              <Link className="secondaryButton" href="/listings">
                清空筛选
              </Link>
            ) : null}
          </div>
        </form>
        <p className="muted">{resultText(filters, listings.length, allListings.length)}</p>
      </section>
      <section className="listingGrid">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
        {listings.length === 0 ? <p className="muted">暂无已授权上架房源，运营正在审核新提交内容。</p> : null}
      </section>
    </main>
  );
}

function resultText(filters: ListingFilterInput, count: number, total: number): string {
  if (!hasListingFilters(filters)) {
    return `共 ${total} 套已授权上架房源`;
  }

  return `筛选后 ${count} 套，全部已授权上架`;
}
