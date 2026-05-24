import { SiteHeader } from "@/components/SiteHeader";

const sections: [string, string[]][] = [
  ["主体信息", ["房源类型", "运营主体或门店名称", "联系人", "联系方式"]],
  ["房源信息", ["区域", "村名/公寓名/位置范围", "房间类型", "是否独立卫浴", "是否有厨房", "采光通风", "可入住日期"]],
  ["费用信息", ["月租", "押金", "付款方式", "水电费标准", "网费", "管理费", "卫生费", "门禁费", "其他费用"]],
  ["安全说明", ["消防设施", "门禁/监控", "是否隔断", "是否存在非居住空间出租", "其他风险"]],
  ["授权确认", ["允许平台公开展示已授权信息", "确认费用披露完整"]]
];

export default function VillageApartmentSubmitPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="formShell">
        <p className="eyebrow">提交审核</p>
        <h1>城中村/公寓提交</h1>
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
