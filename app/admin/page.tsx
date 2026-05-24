import { AdminLayout } from "@/components/AdminLayout";
import { overviewMetrics, reportItems } from "@/domain/admin-fixtures";

export default function AdminPage() {
  return (
    <AdminLayout title="运营概览">
      <section className="metricGrid">
        {overviewMetrics.map(([label, value]) => (
          <article className="metricCard" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>
      <section className="adminPanel">
        <h3>Hermes 待处理提醒</h3>
        <ul>
          {reportItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </AdminLayout>
  );
}
