import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { getRentalStore } from "@/db/store";
import { authorizationStatusLabels, listingStatusLabels, listingTypeLabels, publisherTypeLabels } from "@/domain/labels";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminListingsPage() {
  const listings = getRentalStore().getListings({ includeHidden: true });

  return (
    <AdminLayout title="房源台账">
      <AdminTable
        columns={["ID", "类型", "发布主体", "区域", "月租", "验真", "授权", "状态", "更新时间"]}
        rows={listings.map((listing) => [
          listing.id,
          listingTypeLabels[listing.listingType],
          publisherTypeLabels[listing.publisherType],
          listing.district,
          `${listing.monthlyRent}`,
          listing.verificationLevel,
          authorizationStatusLabels[listing.authorizationStatus],
          listingStatusLabels[listing.listingStatus],
          listing.lastStatusCheckedAt
        ])}
      />
    </AdminLayout>
  );
}
