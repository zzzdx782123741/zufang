import { AdminLayout } from "@/components/AdminLayout";
import { getRentalStore } from "@/db/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default function AdminReportsPage() {
  const logs = getRentalStore().getAuditLogs({ limit: 20 });

  return (
    <AdminLayout title="运营日报">
      <section className="adminPanel">
        <h3>最新操作日志</h3>
        <ul>
          {logs.map((log) => (
            <li key={log.id}>
              {log.createdAt} / {log.operator} / {log.action} / {log.reason}
            </li>
          ))}
          {logs.length === 0 ? <li>暂无操作日志。</li> : null}
        </ul>
      </section>
      <section className="adminPanel">
        <h3>人工处理原则</h3>
        <p>Hermes 只生成建议。上架、下架、验真、投诉结案必须由运营人员确认。</p>
      </section>
    </AdminLayout>
  );
}
