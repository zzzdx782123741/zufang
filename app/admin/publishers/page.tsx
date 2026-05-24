import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { publisherRows } from "@/domain/admin-fixtures";

export default function AdminPublishersPage() {
  return (
    <AdminLayout title="发布方台账">
      <AdminTable columns={["类型", "联系方式", "提交", "上架", "成交", "投诉", "黑名单状态"]} rows={publisherRows} />
    </AdminLayout>
  );
}
