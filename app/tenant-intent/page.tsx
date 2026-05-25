import { BackLink } from "@/components/BackLink";
import { SiteHeader } from "@/components/SiteHeader";
import { getRentalStore } from "@/db/store";
import { submitTenantLeadAction } from "@/server/actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface TenantIntentPageProps {
  searchParams: Promise<{ listing?: string }>;
}

export default async function TenantIntentPage({ searchParams }: TenantIntentPageProps) {
  const params = await searchParams;
  const listings = getRentalStore().getListings();

  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <BackLink href="/">返回首页</BackLink>
        <p className="eyebrow">求租意向</p>
        <h1>提交求租需求</h1>
        <p>运营会先确认房源状态，再联系你安排下一步。</p>
        <form action={submitTenantLeadAction}>
          <fieldset>
            <legend>需求信息</legend>
            <TextInput label="称呼" name="name" required />
            <TextInput label="联系方式" name="contactMethod" required />
            <TextInput label="预算范围" name="budget" placeholder="例如：3500-4000" required />
            <TextInput label="期望区域" name="preferredDistrict" placeholder="例如：朝阳/昌平/大兴" required />
            <TextInput label="期望入住日期" name="expectedMoveIn" placeholder="2026-06-01" required />
            <TextInput label="期望租期" name="expectedLease" placeholder="3 个月/6 个月/1 年" required />
            <TextInput label="看房时间偏好" name="viewingPreference" placeholder="工作日晚/周末" />
            <label>
              <span>意向房源</span>
              <select name="listingId" defaultValue={params.listing ?? ""}>
                <option value="">先不指定，由运营匹配</option>
                {listings.map((listing) => (
                  <option key={listing.id} value={listing.id}>
                    {listing.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>备注</span>
              <textarea name="note" placeholder="是否接受过渡月租、城中村/公寓，或其他限制" />
            </label>
          </fieldset>
          <label className="checkLine">
            <input required type="checkbox" />
            <span>同意平台根据本次需求联系我，不公开我的联系方式。</span>
          </label>
          <button className="primaryButton" type="submit">
            提交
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
      <input name={name} placeholder={placeholder ?? "用于人工匹配和看房确认"} required={required} />
    </label>
  );
}
