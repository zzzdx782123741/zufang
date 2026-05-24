import Link from "next/link";
import { publicRoutes } from "@/domain/navigation";

export function SiteHeader() {
  return (
    <header className="siteHeader">
      <Link className="brand" href="/">
        真实租赁
      </Link>
      <nav aria-label="公开站点导航">
        {publicRoutes.slice(1).map((route) => (
          <Link key={route.href} href={route.href}>
            {route.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
