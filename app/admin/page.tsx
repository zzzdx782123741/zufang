import { AdminLayout } from "@/components/AdminLayout";
import { getRentalStore } from "@/db/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminPage() {
  const store = getRentalStore();
  const overviewMetrics = store.getOverviewMetrics();
  const logs = store.getAuditLogs({ limit: 4 });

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
          {logs.map((log) => (
            <li key={log.id}>
              {log.targetType} / {log.action}：{log.reason}
            </li>
          ))}
          {logs.length === 0 ? <li>暂无操作日志。</li> : null}
        </ul>
      </section>
    </AdminLayout>
  );
}
