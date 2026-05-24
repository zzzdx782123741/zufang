import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { authorizationRows } from "@/domain/admin-fixtures";

export default function AdminAuthorizationsPage() {
  return (
    <AdminLayout title="授权台账">
      <AdminTable columns={["ID", "发布方", "房源", "范围", "来源", "到期", "状态"]} rows={authorizationRows} />
    </AdminLayout>
  );
}
