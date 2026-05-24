import { SiteHeader } from "@/components/SiteHeader";

const sections: [string, string[]][] = [
  ["主体信息", ["B 端主体名称", "联系人", "联系方式", "营业执照或备案信息", "房源授权关系"]],
  ["房源信息", ["区域", "位置范围", "房间类型", "月租", "押金", "最短租期，不少于 30 天", "可入住日期"]],
  ["规则信息", ["是否可转长租", "转长租费用变化", "入住登记责任方", "维修责任方", "退租规则"]],
  ["授权确认", ["允许平台公开展示已授权信息", "确认不发布日租或旅游住宿"]]
];

export default function MonthlyTransitionSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <p className="eyebrow">提交审核</p>
        <h1>空置期过渡月租提交</h1>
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
    </main>
  );
}
