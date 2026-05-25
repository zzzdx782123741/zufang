import { notFound } from "next/navigation";
import { ActionPanel } from "@/components/ActionPanel";
import { BackLink } from "@/components/BackLink";
import { FeeTable } from "@/components/FeeTable";
import { RiskPanel } from "@/components/RiskPanel";
import { SiteHeader } from "@/components/SiteHeader";
import { TrustBadge } from "@/components/TrustBadge";
import { getRentalStore } from "@/db/store";
import { listingTypeLabels, publisherTypeLabels } from "@/domain/labels";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingDetailPage({ params }: ListingDetailPageProps) {
  const { id } = await params;
  const listing = getRentalStore().getListingById(id);

  if (!listing || listing.listingStatus !== "published" || listing.authorizationStatus !== "granted") {
    notFound();
  }

  return (
    <main className="page">
      <SiteHeader />
      <section className="detailShell">
        <article className="detailMain">
          <BackLink href="/listings">返回找房</BackLink>
          <p className="eyebrow">
            {listingTypeLabels[listing.listingType]} · {publisherTypeLabels[listing.publisherType]}
          </p>
          <h1>{listing.title}</h1>
          <div className="metaRow">
            <span>{listing.district}</span>
            <span>{listing.locationHint}</span>
            <span>{listing.availableFrom} 可入住</span>
            <TrustBadge level={listing.verificationLevel} />
          </div>
          <div className="imagePlaceholder">已授权图片/视频区域</div>
          <FeeTable listing={listing} />
          <section className="section">
            <h2>房源信息</h2>
            <p>{listing.locationHint}，最短 {listing.minimumLeaseDays} 天起租。</p>
            <p>发布主体：{publisherTypeLabels[listing.publisherType]}。联系方式不公开，由运营确认状态后联系。</p>
          </section>
          <section className="section">
            <h2>租期与退租</h2>
            <p>付款方式：{listing.paymentSchedule}。退租、续租和转长租规则以审核材料为准。</p>
          </section>
          <RiskPanel notes={listing.riskNotes} />
        </article>
        <ActionPanel listingId={listing.id} />
      </section>
    </main>
  );
}
