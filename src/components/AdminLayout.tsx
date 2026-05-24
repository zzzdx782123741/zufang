import Link from "next/link";
import { adminRoutes } from "@/domain/navigation";

interface AdminLayoutProps {
  title: string;
  children: React.ReactNode;
}

export function AdminLayout({ title, children }: AdminLayoutProps) {
  return (
    <main className="adminShell">
      <aside className="adminNav">
        <h1>运营后台</h1>
        <nav aria-label="运营后台导航">
          {adminRoutes.map((route) => (
            <Link key={route.href} href={route.href}>
              {route.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="adminContent">
        <div className="adminHeader">
          <p className="eyebrow">MVP 台账</p>
          <h2>{title}</h2>
        </div>
        {children}
      </section>
    </main>
  );
}
