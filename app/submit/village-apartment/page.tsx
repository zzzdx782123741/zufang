import { SiteHeader } from "@/components/SiteHeader";
import { submitVillageApartmentListingAction } from "@/server/actions";

export default function VillageApartmentSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <p className="eyebrow">提交审核</p>
        <h1>城中村/公寓提交</h1>
        <form action={submitVillageApartmentListingAction}>
          <fieldset>
            <legend>主体信息</legend>
            <label>
              <span>发布主体类型</span>
              <select name="publisherType" defaultValue="apartment_operator">
                <option value="apartment_operator">公寓运营方</option>
                <option value="rental_company">住房租赁企业</option>
                <option value="brokerage">经纪机构</option>
                <option value="landlord">房东</option>
              </select>
            </label>
            <TextInput label="运营主体或门店名称" name="publisherName" required />
            <TextInput label="联系人" name="contactName" required />
            <TextInput label="联系方式" name="contactMethod" required />
            <TextInput label="房源标题" name="title" placeholder="例如：亦庄区域公寓独卫开间" required />
          </fieldset>
          <fieldset>
            <legend>房源信息</legend>
            <TextInput label="区域" name="district" placeholder="大兴" required />
            <TextInput label="村名/公寓名/位置范围" name="locationHint" placeholder="亦庄线经海路周边" required />
            <TextInput label="房间类型" name="roomType" placeholder="独卫开间/一居室" />
            <TextInput label="可入住日期" name="availableFrom" placeholder="2026-06-05" required />
            <NumberInput label="最短租期（天）" name="minimumLeaseDays" defaultValue={180} required />
          </fieldset>
          <fieldset>
            <legend>费用信息</legend>
            <NumberInput label="月租" name="monthlyRent" required />
            <NumberInput label="押金" name="depositAmount" required />
            <TextInput label="付款方式" name="paymentSchedule" placeholder="押一付一" required />
            <TextInput label="服务费/中介费" name="serviceFee" placeholder="无中介费" required />
            <TextInput label="水电费标准" name="utilityFeeRule" placeholder="电费 1.2 元/度，水费 8 元/吨" required />
            <TextInput label="管理费" name="managementFee" placeholder="150 元/月" />
            <TextInput label="其他费用" name="otherFees" placeholder="网费 80 元/月；门禁费 20 元/月" />
          </fieldset>
          <fieldset>
            <legend>安全说明</legend>
            <label>
              <span>消防、安全和其他风险</span>
              <textarea name="riskNotes" placeholder="例如：需现场确认消防通道；水电费高于居民标准" />
            </label>
          </fieldset>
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
