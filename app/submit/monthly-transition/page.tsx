import { BackLink } from "@/components/BackLink";
import { Field, FormGrid, NumberField, TextAreaField } from "@/components/FormGrid";
import { SiteHeader } from "@/components/SiteHeader";
import { submitMonthlyTransitionListingAction } from "@/server/actions";

export default function MonthlyTransitionSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <BackLink href="/submit">返回发布类型</BackLink>
        <p className="eyebrow">提交审核</p>
        <h1>空置期过渡月租提交</h1>
        <form action={submitMonthlyTransitionListingAction}>
          <fieldset>
            <legend>快速提交</legend>
            <FormGrid>
              <Field label="B 端主体名称" name="publisherName" required span="wide" />
              <Field label="联系人" name="contactName" required />
              <Field label="联系方式" name="contactMethod" required />
              <Field label="区域" name="district" placeholder="朝阳" required />
              <Field label="位置范围" name="locationHint" placeholder="望京 SOHO 周边" required span="wide" />
              <NumberField label="月租" name="monthlyRent" required />
              <NumberField label="押金" name="depositAmount" required />
              <Field label="可入住日期" name="availableFrom" placeholder="2026-06-01" required />
            </FormGrid>
          </fieldset>
          <details className="formDetails">
            <summary>补充信息</summary>
            <fieldset>
              <legend>规则与费用</legend>
              <FormGrid>
                <Field label="房源标题" name="title" placeholder="例如：望京一居室 30 天起过渡月租" span="wide" />
                <Field label="房间类型" name="roomType" placeholder="整租一居/开间" />
                <NumberField defaultValue={30} label="最短租期（不少于 30 天）" min={30} name="minimumLeaseDays" />
                <Field label="付款方式" name="paymentSchedule" placeholder="押一付一" />
                <Field label="服务费/中介费" name="serviceFee" placeholder="成交后向供给方收取服务费" />
                <Field label="水电网费" name="utilityFeeRule" placeholder="商水商电，入住前确认表底" span="wide" />
                <Field label="管理费" name="managementFee" placeholder="300 元/月" />
                <Field label="其他费用" name="otherFees" placeholder="退租保洁 150 元" span="wide" />
                <TextAreaField label="风险说明" name="riskNotes" placeholder="例如：过渡月租不是日租民宿；转长租价格可能变化" />
              </FormGrid>
            </fieldset>
          </details>
          <fieldset>
            <legend>授权确认</legend>
            <label className="checkLine">
              <input name="publicAuthorization" required type="checkbox" />
              <span>允许平台公开展示已授权信息，确认不发布日租或旅游住宿。</span>
            </label>
          </fieldset>
          <button className="primaryButton" type="submit">
            提交审核
          </button>
        </form>
      </section>
    </main>
  );
}
