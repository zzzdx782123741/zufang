import { BackLink } from "@/components/BackLink";
import { Field, FormGrid, NumberField, SelectField, TextAreaField } from "@/components/FormGrid";
import { SiteHeader } from "@/components/SiteHeader";
import { submitVillageApartmentListingAction } from "@/server/actions";

export default function VillageApartmentSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <BackLink href="/submit">返回发布类型</BackLink>
        <p className="eyebrow">提交审核</p>
        <h1>城中村/公寓提交</h1>
        <form action={submitVillageApartmentListingAction}>
          <fieldset>
            <legend>快速提交</legend>
            <FormGrid>
              <SelectField label="发布主体类型" name="publisherType" defaultValue="apartment_operator">
                <option value="apartment_operator">公寓运营方</option>
                <option value="rental_company">住房租赁企业</option>
                <option value="brokerage">经纪机构</option>
                <option value="landlord">房东</option>
              </SelectField>
              <Field label="运营主体或门店名称" name="publisherName" required span="wide" />
              <Field label="联系人" name="contactName" required />
              <Field label="联系方式" name="contactMethod" required />
              <Field label="区域" name="district" placeholder="大兴" required />
              <Field label="村名/公寓名/位置范围" name="locationHint" placeholder="亦庄线经海路周边" required span="wide" />
              <Field label="可入住日期" name="availableFrom" placeholder="2026-06-05" required />
              <NumberField label="月租" name="monthlyRent" required />
              <NumberField label="押金" name="depositAmount" required />
            </FormGrid>
          </fieldset>
          <details className="formDetails">
            <summary>补充信息</summary>
            <fieldset>
              <legend>费用与安全</legend>
              <FormGrid>
                <Field label="房源标题" name="title" placeholder="例如：亦庄区域公寓独卫开间" span="wide" />
                <Field label="房间类型" name="roomType" placeholder="独卫开间/一居室" />
                <Field label="付款方式" name="paymentSchedule" placeholder="押一付一" />
                <NumberField defaultValue={180} label="最短租期（天）" name="minimumLeaseDays" />
                <Field label="服务费/中介费" name="serviceFee" placeholder="无中介费" />
                <Field label="水电费标准" name="utilityFeeRule" placeholder="电费 1.2 元/度，水费 8 元/吨" span="wide" />
                <Field label="管理费" name="managementFee" placeholder="150 元/月" />
                <Field label="其他费用" name="otherFees" placeholder="网费 80 元/月；门禁费 20 元/月" span="wide" />
                <TextAreaField label="消防、安全和其他风险" name="riskNotes" placeholder="例如：需现场确认消防通道；水电费高于居民标准" />
              </FormGrid>
            </fieldset>
          </details>
          <fieldset>
            <legend>授权确认</legend>
            <label className="checkLine">
              <input name="publicAuthorization" required type="checkbox" />
              <span>允许平台公开展示已授权信息，并确认费用披露完整。</span>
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
