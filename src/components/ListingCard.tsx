import Link from "next/link";
import { listingTypeLabels, publisherTypeLabels } from "@/domain/labels";
import type { Listing } from "@/domain/types";
import { TrustBadge } from "./TrustBadge";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const updatedAt = new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(listing.lastStatusCheckedAt));

  return (
    <article className="listingCard">
      <div className="listingCardHeader">
        <div>
          <p className="eyebrow">
            {listing.district} · {listing.locationHint}
          </p>
          <h3>{listing.title}</h3>
        </div>
        <TrustBadge level={listing.verificationLevel} />
      </div>
      <div className="metaRow">
        <span>{listingTypeLabels[listing.listingType]}</span>
        <span>{publisherTypeLabels[listing.publisherType]}</span>
        <span>{listing.minimumLeaseDays} 天起租</span>
      </div>
      <div className="priceRow">
        <strong>月租 {listing.monthlyRent} 元</strong>
        <span>押金 {listing.depositAmount} 元</span>
        <span>{listing.paymentSchedule}</span>
      </div>
      <p className="muted">更新 {updatedAt}</p>
      <p className="riskLine">{listing.riskNotes[0]}</p>
      <Link className="textLink" href={`/listings/${listing.id}`}>
        查看详情
      </Link>
    </article>
  );
}
