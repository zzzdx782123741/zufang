export const overviewMetrics = [
  ["新增房源", "12"],
  ["待审核", "8"],
  ["已上架", "31"],
  ["新线索", "24"],
  ["看房", "5"],
  ["成交", "2"],
  ["投诉中", "1"]
];

export const reviewRows = [
  {
    id: "sublet-hlg-002",
    type: "个人转租",
    district: "昌平",
    rent: "3900",
    materialStatus: "需补同意转租证明",
    authorizationStatus: "待授权",
    verification: "L0",
    status: "待审核",
    owner: "运营 A"
  },
  {
    id: "transition-wj-001",
    type: "过渡月租",
    district: "朝阳",
    rent: "6200",
    materialStatus: "已通过",
    authorizationStatus: "已授权",
    verification: "L1",
    status: "已上架",
    owner: "运营 B"
  }
];

export const leadRows = [
  {
    id: "lead-001",
    listing: "回龙观合租主卧个人转租",
    budget: "3500-4000",
    moveIn: "2026-06-01",
    lease: "3 个月",
    contact: "已隐藏",
    status: "已预约看房",
    owner: "运营 A"
  },
  {
    id: "lead-002",
    listing: "望京一居室 30 天起过渡月租",
    budget: "6000-6500",
    moveIn: "2026-05-28",
    lease: "45 天",
    contact: "已隐藏",
    status: "新线索",
    owner: "运营 B"
  }
];

export const publisherRows = [
  ["当前承租人", "已隐藏", "3", "2", "1", "0", "正常"],
  ["住房租赁企业", "已隐藏", "15", "12", "4", "1", "观察"],
  ["公寓运营方", "已隐藏", "9", "7", "2", "0", "正常"]
];

export const authorizationRows = [
  ["auth-001", "当前承租人", "sublet-hlg-001", "房源公开展示", "平台表单", "2026-06-24", "已授权"],
  ["auth-002", "住房租赁企业", "transition-wj-001", "房源公开展示", "BD 授权", "2026-06-15", "已授权"],
  ["auth-003", "区域公寓", "apartment-yz-001", "图片与费用展示", "平台表单", "2026-06-10", "已授权"]
];

export const complaintRows = [
  ["cmp-001", "transition-wj-001", "住房租赁企业", "费用不一致", "处理中", "中", "运营 B"],
  ["cmp-002", "village-cp-004", "公寓运营方", "水电费未披露", "已下架", "高", "运营 A"]
];

export const reportItems = [
  "超过 24 小时未更新房源：3 套",
  "待补材料房源：5 套",
  "授权 3 天内到期：2 条",
  "建议优先跟进望京过渡月租线索，昨日转化率最高"
];
