import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { getRentalStore } from "@/db/store";
import { leadStatusLabels } from "@/domain/labels";
import type { LeadStatus } from "@/domain/types";
import { updateLeadStatusAction } from "@/server/actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const leadStatusOptions: LeadStatus[] = ["new", "contacted", "viewing_scheduled", "viewed", "invalid", "lost", "won", "complaint"];

export default function AdminLeadsPage() {
  const leads = getRentalStore().getLeads();

  return (
    <AdminLayout title="求租线索">
      <AdminTable
        columns={["ID", "意向房源", "预算", "入住日期", "租期", "联系方式", "状态", "负责人"]}
        rows={leads.map((row) => [
          row.id,
          row.listingTitle,
          row.budget,
          row.expectedMoveIn,
          row.expectedLease,
          "已隐藏",
          leadStatusLabels[row.status],
          row.owner
        ])}
      />
      <section className="adminPanel actionStack">
        <h3>线索跟进</h3>
        {leads.map((lead) => (
          <form action={updateLeadStatusAction} className="adminActionForm" key={lead.id}>
            <input name="leadId" type="hidden" value={lead.id} />
            <strong>{lead.name} / {lead.listingTitle}</strong>
            <label>
              <span>线索状态</span>
              <select name="status" defaultValue={lead.status}>
                {leadStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {leadStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>操作人</span>
              <input name="operator" defaultValue={lead.owner === "待分配" ? "运营 A" : lead.owner} />
            </label>
            <label>
              <span>跟进备注</span>
              <input name="reason" defaultValue="后台人工跟进" />
            </label>
            <button type="submit">保存跟进</button>
          </form>
        ))}
      </section>
    </AdminLayout>
  );
}
