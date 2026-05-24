import { SiteHeader } from "@/components/SiteHeader";
import { submitSubletListingAction } from "@/server/actions";

export default function SubletSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <p className="eyebrow">提交审核</p>
        <h1>个人转租提交</h1>
        <form action={submitSubletListingAction}>
          <fieldset>
            <legend>快速提交</legend>
            <TextInput label="联系人" name="contactName" required />
            <TextInput label="联系方式" name="contactMethod" required />
            <TextInput label="区域" name="district" placeholder="昌平" required />
            <TextInput label="位置范围" name="locationHint" placeholder="回龙观地铁站步行约 12 分钟" required />
            <NumberInput label="月租" name="monthlyRent" required />
            <NumberInput label="押金" name="depositAmount" required />
            <TextInput label="可入住日期" name="availableFrom" placeholder="2026-06-01" required />
          </fieldset>
          <details className="formDetails">
            <summary>补充信息</summary>
            <fieldset>
              <legend>费用与风险</legend>
              <TextInput label="房源标题" name="title" placeholder="例如：回龙观合租主卧个人转租" />
              <TextInput label="房间类型" name="roomType" placeholder="主卧/次卧/整租一居" />
              <TextInput label="付款方式" name="paymentSchedule" placeholder="押一付一" />
              <NumberInput label="最短租期（天）" name="minimumLeaseDays" defaultValue={90} />
              <TextInput label="服务费/中介费" name="serviceFee" placeholder="平台不收求租者服务费" />
              <TextInput label="水电网费" name="utilityFeeRule" placeholder="民水民电，按账单均摊" />
              <TextInput label="管理费" name="managementFee" placeholder="无固定管理费" />
              <TextInput label="其他费用" name="otherFees" placeholder="宽带费按月均摊" />
              <label>
                <span>风险说明</span>
                <textarea name="riskNotes" placeholder="例如：合租场景需确认室友同意；续租价格需再次确认" />
              </label>
            </fieldset>
          </details>
          <fieldset>
            <legend>授权确认</legend>
            <label className="checkLine">
              <input name="subletPermissionGranted" required type="checkbox" />
              <span>确认已取得出租方或管理方同意转租。</span>
            </label>
            <label className="checkLine">
              <input name="publicAuthorization" required type="checkbox" />
              <span>允许平台公开展示已授权信息，未授权联系方式不公开。</span>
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

function TextInput({ label, name, placeholder, required }: { label: string; name: string; placeholder?: string; required?: boolean }) {
  return (
    <label>
      <span>{label}</span>
      <input name={name} placeholder={placeholder ?? "提交后由运营复核"} required={required} />
    </label>
  );
}

function NumberInput({ label, name, defaultValue, required }: { label: string; name: string; defaultValue?: number; required?: boolean }) {
  return (
    <label>
      <span>{label}</span>
      <input defaultValue={defaultValue} min={0} name={name} required={required} type="number" />
    </label>
  );
}
