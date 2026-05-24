export interface RouteItem {
  href: string;
  label: string;
  description: string;
}

export const publicRoutes: RouteItem[] = [
  { href: "/", label: "首页", description: "平台定位和核心入口" },
  { href: "/listings", label: "找房", description: "查看已上架房源" },
  { href: "/submit", label: "发布房源", description: "选择房源类型并提交材料" },
  { href: "/tenant-intent", label: "求租登记", description: "提交预算、区域和看房偏好" },
  { href: "/authorization", label: "授权说明", description: "了解平台如何使用发布信息" }
];

export const submitRoutes: RouteItem[] = [
  { href: "/submit/sublet", label: "个人转租", description: "当前承租人转出剩余租期" },
  { href: "/submit/monthly-transition", label: "过渡月租", description: "B 端空置房源，30 天以上" },
  { href: "/submit/village-apartment", label: "城中村/公寓", description: "自建房、区域公寓和集中式公寓" }
];

export const adminRoutes: RouteItem[] = [
  { href: "/admin", label: "概览", description: "运营指标和待处理事项" },
  { href: "/admin/reviews", label: "审核", description: "处理待审核房源" },
  { href: "/admin/listings", label: "房源", description: "管理已上架和历史房源" },
  { href: "/admin/leads", label: "线索", description: "跟进求租意向和看房结果" },
  { href: "/admin/publishers", label: "发布方", description: "管理转租人和 B 端供给方" },
  { href: "/admin/authorizations", label: "授权", description: "管理公开展示授权" },
  { href: "/admin/complaints", label: "投诉", description: "处理投诉与黑名单" },
  { href: "/admin/reports", label: "日报", description: "查看 Hermes 运营摘要" }
];
