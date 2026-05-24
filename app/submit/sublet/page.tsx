import { SiteHeader } from "@/components/SiteHeader";

export default function SubletSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <FormShell
        title="个人转租提交"
        sections={[
          ["基础信息", ["联系人", "联系方式", "区域", "位置范围", "房间类型", "月租", "押金", "付款方式", "可入住日期"]],
          ["转租信息", ["当前合同起止日期", "剩余租期", "押金退还方式", "是否取得同意转租", "同意转租证明", "是否可续租", "合租室友是否同意"]],
          ["费用与风险", ["服务费/中介费", "水电网费", "其他费用", "退租规则", "风险说明"]],
          ["授权确认", ["允许平台公开展示已授权信息", "确认未授权联系方式不公开"]]
        ]}
      />
    </main>
  );
}

function FormShell({ title, sections }: { title: string; sections: [string, string[]][] }) {
  return (
    <section className="formShell">
      <p className="eyebrow">提交审核</p>
      <h1>{title}</h1>
      {sections.map(([heading, fields]) => (
        <fieldset key={heading}>
          <legend>{heading}</legend>
          {fields.map((field) => (
            <label key={field}>
              <span>{field}</span>
              <input placeholder="提交后由运营复核" />
            </label>
          ))}
        </fieldset>
      ))}
      <button className="primaryButton" type="button">
        提交审核
      </button>
    </section>
  );
}
