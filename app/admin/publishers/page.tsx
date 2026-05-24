import { AdminLayout } from "@/components/AdminLayout";
import { AdminTable } from "@/components/AdminTable";
import { getRentalStore } from "@/db/store";
import { publisherTypeLabels } from "@/domain/labels";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminPublishersPage() {
  const publishers = getRentalStore().getPublishers();

  return (
    <AdminLayout title="发布方台账">
      <AdminTable
        columns={["ID", "类型", "主体", "联系人", "联系方式", "来源", "风险状态", "更新时间"]}
        rows={publishers.map((publisher) => [
          publisher.id,
          publisherTypeLabels[publisher.publisherType],
          publisher.publisherName,
          publisher.contactName,
          "已隐藏",
          publisher.sourceChannel,
          publisher.riskFlag,
          publisher.updatedAt
        ])}
      />
    </AdminLayout>
  );
}
