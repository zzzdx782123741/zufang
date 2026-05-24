import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { complaintRows } from "@/domain/admin-fixtures";

export default function AdminComplaintsPage() {
  return (
    <AdminLayout title="投诉与黑名单">
      <AdminTable columns={["ID", "房源", "发布方", "类型", "状态", "严重程度", "负责人"]} rows={complaintRows} />
      <div className="buttonRow">
        <button type="button">暂停展示</button>
        <button type="button">下架</button>
        <button type="button">加入黑名单</button>
        <button type="button">关闭投诉</button>
      </div>
    </AdminLayout>
  );
}
