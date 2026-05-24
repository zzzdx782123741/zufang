import { SiteHeader } from "@/components/SiteHeader";

const fields = ["称呼", "联系方式", "预算范围", "期望区域", "期望入住日期", "期望租期", "是否接受过渡月租", "是否接受城中村/公寓", "看房时间偏好", "备注"];

export default function TenantIntentPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <p className="eyebrow">求租意向</p>
        <h1>提交求租需求</h1>
        <p>运营会先确认房源状态，再联系你安排下一步。</p>
        <fieldset>
          <legend>需求信息</legend>
          {fields.map((field) => (
            <label key={field}>
              <span>{field}</span>
              <input placeholder="用于人工匹配和看房确认" />
            </label>
          ))}
        </fieldset>
        <label className="checkLine">
          <input type="checkbox" />
          <span>同意平台根据本次需求联系我，不公开我的联系方式。</span>
        </label>
        <button className="primaryButton" type="button">
          提交
        </button>
      </section>
    </main>
  );
}
