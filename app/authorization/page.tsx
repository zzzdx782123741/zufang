import { BackLink } from "@/components/BackLink";
import { SiteHeader } from "@/components/SiteHeader";

export default function AuthorizationPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="pageHeader">
        <BackLink href="/">返回首页</BackLink>
        <p className="eyebrow">授权说明</p>
        <h1>平台如何使用房源信息</h1>
        <p>平台只公开展示发布方授权的信息。联系方式、合同材料和证照原件默认不公开。</p>
      </section>
      <section className="section">
        <h2>公开展示字段</h2>
        <p>房源类型、位置范围、价格、费用清单、可入住日期、验真等级、风险提示和已授权图片。</p>
      </section>
      <section className="section">
        <h2>不会公开展示</h2>
        <p>合同关键页、身份证明、营业执照原件、未授权联系方式、内部审核备注和投诉处理细节。</p>
      </section>
      <section className="section">
        <h2>撤回方式</h2>
        <p>发布方可以要求撤回授权。运营确认后，应下架或停止展示相关内容。</p>
      </section>
    </main>
  );
}
