import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { SiteHeader } from "@/components/SiteHeader";

interface SubmitSuccessPageProps {
  searchParams: Promise<{ type?: string; id?: string }>;
}

export default async function SubmitSuccessPage({ searchParams }: SubmitSuccessPageProps) {
  const params = await searchParams;
  const isLead = params.type === "lead";

  return (
    <main className="page">
      <SiteHeader />
      <section className="pageHeader">
        <BackLink href="/">返回首页</BackLink>
        <p className="eyebrow">{isLead ? "线索已提交" : "房源已提交"}</p>
        <h1>{isLead ? "运营会先确认房源状态" : "已进入待审核队列"}</h1>
        <p>
          记录 ID：{params.id ?? "已生成"}。{isLead ? "后台可在求租线索台账继续跟进。" : "后台可在房源审核台账查看并处理。"}
        </p>
        <div className="buttonRow">
          <Link className="primaryButton" href={isLead ? "/admin/leads" : "/admin/reviews"}>
            查看后台记录
          </Link>
          <Link className="secondaryButton" href="/listings">
            返回找房
          </Link>
        </div>
      </section>
    </main>
  );
}
