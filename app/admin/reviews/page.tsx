import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { getRentalStore } from "@/db/store";
import { authorizationStatusLabels, listingStatusLabels, listingTypeLabels } from "@/domain/labels";
import type { AuthorizationStatus, ListingStatus, VerificationLevel } from "@/domain/types";
import { updateListingReviewAction } from "@/server/actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const listingStatusOptions: ListingStatus[] = ["pending_review", "needs_more_info", "published", "downgraded", "removed", "rented", "expired", "rejected"];
const authorizationStatusOptions: AuthorizationStatus[] = ["pending", "granted", "expired", "revoked", "rejected"];
const verificationOptions: VerificationLevel[] = ["L0", "L1", "L2", "L3"];

export default function AdminReviewsPage() {
  const listings = getRentalStore().getListings({ includeHidden: true });

  return (
    <AdminLayout title="房源审核">
      <AdminTable
        columns={["ID", "类型", "区域", "月租", "授权状态", "验真", "状态", "更新时间"]}
        rows={listings.map((listing) => [
          listing.id,
          listingTypeLabels[listing.listingType],
          listing.district,
          `${listing.monthlyRent}`,
          authorizationStatusLabels[listing.authorizationStatus],
          listing.verificationLevel,
          listingStatusLabels[listing.listingStatus],
          listing.lastStatusCheckedAt
        ])}
      />
      <section className="adminPanel actionStack">
        <h3>人工审核操作</h3>
        {listings.map((listing) => (
          <form action={updateListingReviewAction} className="adminActionForm" key={listing.id}>
            <input name="listingId" type="hidden" value={listing.id} />
            <strong>{listing.title}</strong>
            <label>
              <span>房源状态</span>
              <select name="listingStatus" defaultValue={listing.listingStatus}>
                {listingStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {listingStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>授权状态</span>
              <select name="authorizationStatus" defaultValue={listing.authorizationStatus}>
                {authorizationStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {authorizationStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>验真等级</span>
              <select name="verificationLevel" defaultValue={listing.verificationLevel}>
                {verificationOptions.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>操作人</span>
              <input name="operator" defaultValue="运营 A" />
            </label>
            <label>
              <span>原因</span>
              <input name="reason" defaultValue="后台人工审核" />
            </label>
            <button type="submit">保存审核</button>
          </form>
        ))}
      </section>
    </AdminLayout>
  );
}
