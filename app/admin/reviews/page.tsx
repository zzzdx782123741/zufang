import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { reviewRows } from "@/domain/admin-fixtures";

export default function AdminReviewsPage() {
  return (
    <AdminLayout title="房源审核">
      <AdminTable
        columns={["ID", "类型", "区域", "月租", "材料状态", "授权状态", "验真", "状态", "负责人"]}
        rows={reviewRows.map((row) => [
          row.id,
          row.type,
          row.district,
          row.rent,
          row.materialStatus,
          row.authorizationStatus,
          row.verification,
          row.status,
          row.owner
        ])}
      />
      <div className="buttonRow">
        <button type="button">通过</button>
        <button type="button">补材料</button>
        <button type="button">拒绝</button>
        <button type="button">下架</button>
      </div>
    </AdminLayout>
  );
}
