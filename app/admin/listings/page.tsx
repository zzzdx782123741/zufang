import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { listings } from "@/domain/fixtures";
import { listingTypeLabels, publisherTypeLabels } from "@/domain/labels";

export default function AdminListingsPage() {
  return (
    <AdminLayout title="房源台账">
      <AdminTable
        columns={["ID", "类型", "发布主体", "区域", "月租", "验真", "状态", "更新时间"]}
        rows={listings.map((listing) => [
          listing.id,
          listingTypeLabels[listing.listingType],
          publisherTypeLabels[listing.publisherType],
          listing.district,
          `${listing.monthlyRent}`,
          listing.verificationLevel,
          listing.listingStatus,
          listing.lastStatusCheckedAt
        ])}
      />
    </AdminLayout>
  );
}
