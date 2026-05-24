import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { getRentalStore } from "@/db/store";
import { authorizationStatusLabels } from "@/domain/labels";
import type { AuthorizationStatus } from "@/domain/types";
import { updateAuthorizationStatusAction } from "@/server/actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const authorizationStatusOptions: AuthorizationStatus[] = ["pending", "granted", "expired", "revoked", "rejected"];

export default function AdminAuthorizationsPage() {
  const authorizations = getRentalStore().getAuthorizations();

  return (
    <AdminLayout title="授权台账">
      <AdminTable
        columns={["ID", "发布方", "房源", "范围", "来源", "到期", "状态"]}
        rows={authorizations.map((authorization) => [
          authorization.id,
          authorization.publisherId ?? "未关联",
          authorization.listingId,
          authorization.scope,
          authorization.source,
          authorization.expiresAt,
          authorizationStatusLabels[authorization.status]
        ])}
      />
      <section className="adminPanel actionStack">
        <h3>授权状态处理</h3>
        {authorizations.map((authorization) => (
          <form action={updateAuthorizationStatusAction} className="adminActionForm" key={authorization.id}>
            <input name="authorizationId" type="hidden" value={authorization.id} />
            <strong>{authorization.listingId}</strong>
            <label>
              <span>授权状态</span>
              <select name="status" defaultValue={authorization.status}>
                {authorizationStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {authorizationStatusLabels[status]}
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
              <input name="reason" defaultValue="后台人工处理授权" />
            </label>
            <button type="submit">保存授权</button>
          </form>
        ))}
      </section>
    </AdminLayout>
  );
}
