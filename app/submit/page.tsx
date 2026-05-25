import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { SiteHeader } from "@/components/SiteHeader";
import { submitRoutes } from "@/domain/navigation";

const rejectRules: Record<string, string> = {
  "/submit/sublet": "不接受未经出租方或管理方同意的可签约转租。",
  "/submit/monthly-transition": "不接受日租、小时房、旅游住宿型房源。",
  "/submit/village-apartment": "不接受严重消防风险、群租隔断或非居住空间出租。"
};

export default function SubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="pageHeader">
        <BackLink href="/">返回首页</BackLink>
        <p className="eyebrow">发布前分流</p>
        <h1>请选择你的房源类型</h1>
        <p>不同房源需要不同材料。先选类型，再进入对应表单。</p>
      </section>
      <section className="grid3">
        {submitRoutes.map((route) => (
          <Link className="infoCard" key={route.href} href={route.href}>
            <h2>{route.label}</h2>
            <p>{route.description}</p>
            <p className="dangerText">{rejectRules[route.href]}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
