import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { getRentalStore } from "@/db/store";
import { updateComplaintStatusAction } from "@/server/actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminComplaintsPage() {
  const complaints = getRentalStore().getComplaints();

  return (
    <AdminLayout title="投诉与黑名单">
      <AdminTable
        columns={["ID", "房源", "发布方", "类型", "状态", "严重程度", "负责人"]}
        rows={complaints.map((complaint) => [
          complaint.id,
          complaint.listingId,
          complaint.publisherId ?? "未关联",
          complaint.complaintType,
          complaint.status,
          complaint.severity,
          complaint.owner
        ])}
      />
      <section className="adminPanel actionStack">
        <h3>投诉处理</h3>
        {complaints.map((complaint) => (
          <form action={updateComplaintStatusAction} className="adminActionForm" key={complaint.id}>
            <input name="complaintId" type="hidden" value={complaint.id} />
            <strong>{complaint.listingId} / {complaint.complaintType}</strong>
            <label>
              <span>投诉状态</span>
              <select name="status" defaultValue={complaint.status}>
                <option value="处理中">处理中</option>
                <option value="暂停展示">暂停展示</option>
                <option value="已下架">已下架</option>
                <option value="黑名单">黑名单</option>
                <option value="已结案">已结案</option>
              </select>
            </label>
            <label>
              <span>操作人</span>
              <input name="operator" defaultValue={complaint.owner} />
            </label>
            <label>
              <span>原因</span>
              <input name="reason" defaultValue="后台人工处理投诉" />
            </label>
            <button type="submit">保存投诉</button>
          </form>
        ))}
      </section>
    </AdminLayout>
  );
}
