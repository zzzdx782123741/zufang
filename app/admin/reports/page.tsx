import { AdminLayout } from "@/components/AdminLayout";
import { reportItems } from "@/domain/admin-fixtures";

export default function AdminReportsPage() {
  return (
    <AdminLayout title="运营日报">
      <section className="adminPanel">
        <h3>Hermes 运营摘要</h3>
        <ul>
          {reportItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="adminPanel">
        <h3>人工处理原则</h3>
        <p>Hermes 只生成建议。上架、下架、验真、投诉结案必须由运营人员确认。</p>
      </section>
    </AdminLayout>
  );
}
