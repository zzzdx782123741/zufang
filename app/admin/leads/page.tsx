import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { leadRows } from "@/domain/admin-fixtures";

export default function AdminLeadsPage() {
  return (
    <AdminLayout title="求租线索">
      <AdminTable
        columns={["ID", "意向房源", "预算", "入住日期", "租期", "联系方式", "状态", "负责人"]}
        rows={leadRows.map((row) => [row.id, row.listing, row.budget, row.moveIn, row.lease, row.contact, row.status, row.owner])}
      />
      <div className="buttonRow">
        <button type="button">标记已联系</button>
        <button type="button">预约看房</button>
        <button type="button">已看房</button>
        <button type="button">已成交</button>
      </div>
    </AdminLayout>
  );
}
