# MVP Rental Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a working MVP web prototype for the Beijing real-rental matching platform, covering public listing flows, submission flows, tenant intent capture, admin ledgers, and automation-ready operational data.

**Architecture:** Use a Next.js App Router application with TypeScript and static in-repo fixture data for the first MVP. Keep domain rules in `src/domain/*`, UI composition in `src/components/*`, public routes under `app/*`, and admin routes under `app/admin/*`. Do not add database, payment, account, chat, crawler, or external automation integrations in v0.1.

**Tech Stack:** Next.js, React, TypeScript, CSS modules/global CSS, Vitest, Testing Library, Playwright for final smoke verification.

---

## File Structure

- Create `package.json`: npm scripts and dependencies.
- Create `tsconfig.json`, `next.config.mjs`, `vitest.config.ts`, `playwright.config.ts`: build and test configuration.
- Create `app/layout.tsx`, `app/globals.css`: global shell and visual system.
- Create `src/domain/types.ts`: listing, publisher, authorization, lead, audit, status types.
- Create `src/domain/rules.ts`: verification, visibility, rejection, expiry, and metric rules.
- Create `src/domain/fixtures.ts`: realistic MVP fixture data for listings, publishers, authorizations, leads, audit logs, reports.
- Create `src/domain/navigation.ts`: public/admin route metadata.
- Create `src/components/*`: layout, listing card, trust badges, fee table, risk panel, admin table primitives.
- Create public routes: `app/page.tsx`, `app/listings/page.tsx`, `app/listings/[id]/page.tsx`, `app/submit/page.tsx`, `app/submit/sublet/page.tsx`, `app/submit/monthly-transition/page.tsx`, `app/submit/village-apartment/page.tsx`, `app/tenant-intent/page.tsx`, `app/authorization/page.tsx`.
- Create admin routes: `app/admin/page.tsx`, `app/admin/reviews/page.tsx`, `app/admin/listings/page.tsx`, `app/admin/leads/page.tsx`, `app/admin/publishers/page.tsx`, `app/admin/authorizations/page.tsx`, `app/admin/complaints/page.tsx`, `app/admin/reports/page.tsx`.
- Create tests: `tests/domain/rules.test.ts`, `tests/domain/navigation.test.ts`, `tests/ui/listing-card.test.tsx`, `tests/e2e/mvp-smoke.spec.ts`.

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `app/layout.tsx`
- Create: `app/globals.css`

- [ ] **Step 1: Write the package manifest**

Create `package.json`:

```json
{
  "name": "zufang-mvp",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "next": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@playwright/test": "latest",
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "@vitejs/plugin-react": "latest",
    "typescript": "latest",
    "vitest": "latest",
    "jsdom": "latest"
  }
}
```

- [ ] **Step 2: Add TypeScript and test config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Create `next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

Create `vitest.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    globals: true
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname
    }
  }
});
```

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true
  },
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure"
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } }
  ]
});
```

- [ ] **Step 3: Add app shell**

Create `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "北京真实租赁撮合",
  description: "面向转租、过渡月租、城中村与公寓房源的真实租赁撮合 MVP"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

Create `app/globals.css` with a restrained operational visual system:

```css
:root {
  color-scheme: light;
  --bg: #f7f7f4;
  --surface: #ffffff;
  --surface-muted: #f0f4f2;
  --text: #1f2933;
  --muted: #62706a;
  --line: #d8dfda;
  --primary: #0f766e;
  --primary-strong: #115e59;
  --warning: #b45309;
  --danger: #b91c1c;
  --ok: #166534;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

a {
  color: inherit;
  text-decoration: none;
}

button,
input,
select,
textarea {
  font: inherit;
}

.page {
  min-height: 100vh;
}
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 5: Build smoke check**

Run: `npm run build`

Expected: build fails only if routes have not been created yet. If only scaffold exists, create a minimal `app/page.tsx` with `export default function Page() { return <main>北京真实租赁撮合</main>; }` and rerun.

- [ ] **Step 6: Commit**

Run:

```bash
git add package.json package-lock.json tsconfig.json next.config.mjs vitest.config.ts playwright.config.ts app
git commit -m "chore: scaffold rental mvp app"
```

## Task 2: Domain Rules With TDD

**Files:**
- Create: `tests/setup.ts`
- Create: `tests/domain/rules.test.ts`
- Create: `src/domain/types.ts`
- Create: `src/domain/rules.ts`
- Create: `src/domain/fixtures.ts`

- [ ] **Step 1: Write failing domain tests**

Create `tests/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

Create `tests/domain/rules.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  canDisplayAsVerified,
  getMissingListingRequirements,
  getPublicListingSummary,
  shouldBlockAutomationAction,
  shouldRejectListing
} from "@/domain/rules";
import { listings } from "@/domain/fixtures";

describe("房源审核规则", () => {
  it("低于 L1 的房源不能展示为已核验", () => {
    expect(canDisplayAsVerified("L0")).toBe(false);
    expect(canDisplayAsVerified("L1")).toBe(true);
  });

  it("拒绝 30 天以下过渡月租房源", () => {
    const listing = { ...listings[1], minimumLeaseDays: 7 };
    expect(shouldRejectListing(listing)).toContain("过渡月租最短租期不得低于 30 天");
  });

  it("个人转租缺少同意转租证明时需要补材料", () => {
    const listing = { ...listings[0], subletPermissionStatus: "missing" as const };
    expect(getMissingListingRequirements(listing)).toContain("出租方或管理方同意转租证明");
  });

  it("公开摘要不能暴露内部联系方式和授权证据", () => {
    const summary = getPublicListingSummary(listings[0]);
    expect(summary).not.toHaveProperty("contactMethod");
    expect(summary).not.toHaveProperty("authorizationEvidenceUrl");
    expect(summary.monthlyRent).toBeGreaterThan(0);
  });

  it("阻止高风险自动化动作", () => {
    expect(shouldBlockAutomationAction("bulk_external_scrape")).toBe(true);
    expect(shouldBlockAutomationAction("daily_ops_report")).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify RED**

Run: `npm test -- tests/domain/rules.test.ts`

Expected: FAIL because `@/domain/rules` and fixtures do not exist.

- [ ] **Step 3: Implement domain types and fixtures**

Create `src/domain/types.ts`:

```ts
export type ListingType = "sublet" | "monthly_transition" | "village_apartment";
export type PublisherType = "current_tenant" | "landlord" | "brokerage" | "rental_company" | "apartment_operator";
export type VerificationLevel = "L0" | "L1" | "L2" | "L3";
export type ListingStatus = "draft" | "pending_review" | "needs_more_info" | "approved" | "published" | "downgraded" | "expired" | "rented" | "rejected" | "removed";
export type AuthorizationStatus = "not_required" | "pending" | "granted" | "expired" | "revoked" | "rejected";
export type SubletPermissionStatus = "not_applicable" | "missing" | "granted";
export type LeadStatus = "new" | "contacted" | "viewing_scheduled" | "viewed" | "invalid" | "lost" | "won" | "complaint";
export type AutomationAction = "daily_ops_report" | "missing_materials_check" | "status_expiry_check" | "draft_outreach_message" | "channel_conversion_summary" | "bulk_external_scrape" | "bulk_external_message" | "auto_mark_verified" | "auto_close_complaint";

export interface Listing {
  id: string;
  listingType: ListingType;
  title: string;
  district: string;
  locationHint: string;
  publisherType: PublisherType;
  monthlyRent: number;
  depositAmount: number;
  paymentSchedule: string;
  serviceFee: string;
  utilityFeeRule: string;
  managementFee: string;
  otherFees: string;
  minimumLeaseDays: number;
  availableFrom: string;
  verificationLevel: VerificationLevel;
  listingStatus: ListingStatus;
  authorizationStatus: AuthorizationStatus;
  subletPermissionStatus: SubletPermissionStatus;
  lastStatusCheckedAt: string;
  riskNotes: string[];
  authorizedImages: string[];
  contactMethod: string;
  authorizationEvidenceUrl?: string;
}

export interface PublicListingSummary {
  id: string;
  listingType: ListingType;
  title: string;
  district: string;
  locationHint: string;
  publisherType: PublisherType;
  monthlyRent: number;
  depositAmount: number;
  paymentSchedule: string;
  minimumLeaseDays: number;
  verificationLevel: VerificationLevel;
  listingStatus: ListingStatus;
  lastStatusCheckedAt: string;
  riskNotes: string[];
}
```

Create `src/domain/fixtures.ts`:

```ts
import type { Listing } from "./types";

export const listings: Listing[] = [
  {
    id: "sublet-hlg-001",
    listingType: "sublet",
    title: "回龙观合租主卧个人转租",
    district: "昌平",
    locationHint: "回龙观地铁站步行约 12 分钟",
    publisherType: "current_tenant",
    monthlyRent: 3600,
    depositAmount: 3600,
    paymentSchedule: "押一付一",
    serviceFee: "平台不收求租者服务费",
    utilityFeeRule: "民水民电，按账单均摊",
    managementFee: "无固定管理费",
    otherFees: "宽带费按月均摊",
    minimumLeaseDays: 90,
    availableFrom: "2026-06-01",
    verificationLevel: "L2",
    listingStatus: "published",
    authorizationStatus: "granted",
    subletPermissionStatus: "granted",
    lastStatusCheckedAt: "2026-05-24T09:00:00+08:00",
    riskNotes: ["合租场景需确认室友同意", "续租价格需与管理方再次确认"],
    authorizedImages: ["/images/listing-placeholder.svg"],
    contactMethod: "hidden-phone-001",
    authorizationEvidenceUrl: "internal://authorization/sublet-hlg-001"
  },
  {
    id: "transition-wj-001",
    listingType: "monthly_transition",
    title: "望京一居室 30 天起过渡月租",
    district: "朝阳",
    locationHint: "望京 SOHO 周边",
    publisherType: "rental_company",
    monthlyRent: 6200,
    depositAmount: 6200,
    paymentSchedule: "押一付一",
    serviceFee: "成交后向供给方收取服务费",
    utilityFeeRule: "商水商电，入住前确认表底",
    managementFee: "300 元/月",
    otherFees: "退租保洁 150 元",
    minimumLeaseDays: 30,
    availableFrom: "2026-05-28",
    verificationLevel: "L1",
    listingStatus: "published",
    authorizationStatus: "granted",
    subletPermissionStatus: "not_applicable",
    lastStatusCheckedAt: "2026-05-24T11:00:00+08:00",
    riskNotes: ["过渡月租不是日租民宿", "转长租价格可能变化"],
    authorizedImages: ["/images/listing-placeholder.svg"],
    contactMethod: "hidden-company-001",
    authorizationEvidenceUrl: "internal://authorization/transition-wj-001"
  },
  {
    id: "apartment-yz-001",
    listingType: "village_apartment",
    title: "亦庄区域公寓独卫开间",
    district: "大兴",
    locationHint: "亦庄线经海路周边",
    publisherType: "apartment_operator",
    monthlyRent: 2800,
    depositAmount: 2800,
    paymentSchedule: "押一付一",
    serviceFee: "无中介费",
    utilityFeeRule: "电费 1.2 元/度，水费 8 元/吨",
    managementFee: "150 元/月",
    otherFees: "网费 80 元/月",
    minimumLeaseDays: 180,
    availableFrom: "2026-06-05",
    verificationLevel: "L1",
    listingStatus: "published",
    authorizationStatus: "granted",
    subletPermissionStatus: "not_applicable",
    lastStatusCheckedAt: "2026-05-23T20:00:00+08:00",
    riskNotes: ["需现场确认消防通道和隔音", "水电费高于居民标准"],
    authorizedImages: ["/images/listing-placeholder.svg"],
    contactMethod: "hidden-apartment-001",
    authorizationEvidenceUrl: "internal://authorization/apartment-yz-001"
  }
];
```

- [ ] **Step 4: Implement domain rules**

Create `src/domain/rules.ts`:

```ts
import type { AutomationAction, Listing, PublicListingSummary, VerificationLevel } from "./types";

export function canDisplayAsVerified(level: VerificationLevel): boolean {
  return level !== "L0";
}

export function shouldRejectListing(listing: Listing): string[] {
  const reasons: string[] = [];

  if (listing.listingType === "monthly_transition" && listing.minimumLeaseDays < 30) {
    reasons.push("过渡月租最短租期不得低于 30 天");
  }

  if (listing.listingType === "sublet" && listing.subletPermissionStatus !== "granted") {
    reasons.push("个人转租必须取得出租方或管理方同意");
  }

  if (listing.authorizationStatus === "revoked" || listing.authorizationStatus === "rejected") {
    reasons.push("未获得有效公开授权");
  }

  return reasons;
}

export function getMissingListingRequirements(listing: Listing): string[] {
  const missing: string[] = [];

  if (listing.listingType === "sublet" && listing.subletPermissionStatus !== "granted") {
    missing.push("出租方或管理方同意转租证明");
  }

  if (listing.authorizationStatus !== "granted" && listing.authorizationStatus !== "not_required") {
    missing.push("公开展示授权");
  }

  if (!listing.utilityFeeRule || !listing.paymentSchedule) {
    missing.push("费用披露");
  }

  return missing;
}

export function getPublicListingSummary(listing: Listing): PublicListingSummary {
  return {
    id: listing.id,
    listingType: listing.listingType,
    title: listing.title,
    district: listing.district,
    locationHint: listing.locationHint,
    publisherType: listing.publisherType,
    monthlyRent: listing.monthlyRent,
    depositAmount: listing.depositAmount,
    paymentSchedule: listing.paymentSchedule,
    minimumLeaseDays: listing.minimumLeaseDays,
    verificationLevel: listing.verificationLevel,
    listingStatus: listing.listingStatus,
    lastStatusCheckedAt: listing.lastStatusCheckedAt,
    riskNotes: listing.riskNotes
  };
}

export function shouldBlockAutomationAction(action: AutomationAction): boolean {
  return ["bulk_external_scrape", "bulk_external_message", "auto_mark_verified", "auto_close_complaint"].includes(action);
}
```

- [ ] **Step 5: Run test to verify GREEN**

Run: `npm test -- tests/domain/rules.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

Run:

```bash
git add src/domain tests/setup.ts tests/domain/rules.test.ts
git commit -m "feat: add rental domain rules"
```

## Task 3: Navigation and Route Metadata

**Files:**
- Create: `tests/domain/navigation.test.ts`
- Create: `src/domain/navigation.ts`

- [ ] **Step 1: Write failing navigation tests**

Create `tests/domain/navigation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { adminRoutes, publicRoutes, submitRoutes } from "@/domain/navigation";

describe("MVP 路由结构", () => {
  it("公开站点包含 PRD 要求的核心页面", () => {
    expect(publicRoutes.map((route) => route.href)).toEqual([
      "/",
      "/listings",
      "/submit",
      "/tenant-intent",
      "/authorization"
    ]);
  });

  it("发布入口必须包含三类房源", () => {
    expect(submitRoutes.map((route) => route.href)).toEqual([
      "/submit/sublet",
      "/submit/monthly-transition",
      "/submit/village-apartment"
    ]);
  });

  it("运营后台包含审核、房源、线索、授权和投诉", () => {
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/reviews");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/listings");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/leads");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/authorizations");
    expect(adminRoutes.map((route) => route.href)).toContain("/admin/complaints");
  });
});
```

- [ ] **Step 2: Run test to verify RED**

Run: `npm test -- tests/domain/navigation.test.ts`

Expected: FAIL because `@/domain/navigation` does not exist.

- [ ] **Step 3: Implement route metadata**

Create `src/domain/navigation.ts`:

```ts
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
```

- [ ] **Step 4: Run test to verify GREEN**

Run: `npm test -- tests/domain/navigation.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add src/domain/navigation.ts tests/domain/navigation.test.ts
git commit -m "feat: add mvp navigation model"
```

## Task 4: Public UI Components

**Files:**
- Create: `tests/ui/listing-card.test.tsx`
- Create: `src/components/SiteHeader.tsx`
- Create: `src/components/ListingCard.tsx`
- Create: `src/components/TrustBadge.tsx`
- Create: `src/components/FeeTable.tsx`
- Create: `src/components/RiskPanel.tsx`
- Create: `src/components/ActionPanel.tsx`

- [ ] **Step 1: Write failing listing card test**

Create `tests/ui/listing-card.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListingCard } from "@/components/ListingCard";
import { listings } from "@/domain/fixtures";

describe("ListingCard", () => {
  it("展示房源卡片必须包含费用、主体、验真和更新时间", () => {
    render(<ListingCard listing={listings[0]} />);

    expect(screen.getByText("回龙观合租主卧个人转租")).toBeInTheDocument();
    expect(screen.getByText("当前承租人")).toBeInTheDocument();
    expect(screen.getByText("验真 L2")).toBeInTheDocument();
    expect(screen.getByText("月租 3600 元")).toBeInTheDocument();
    expect(screen.getByText(/更新/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify RED**

Run: `npm test -- tests/ui/listing-card.test.tsx`

Expected: FAIL because `ListingCard` does not exist.

- [ ] **Step 3: Implement public components**

Create the components with the following behavior:

- `SiteHeader` renders public navigation from `publicRoutes`.
- `TrustBadge` renders `验真 L0/L1/L2/L3` and never claims L0 is verified.
- `ListingCard` renders title, district, location, publisher label, monthly rent, deposit, lease days, verification, update time, and risk note.
- `FeeTable` renders fee rows from a listing.
- `RiskPanel` renders risk notes prominently.
- `ActionPanel` renders a primary link to `/tenant-intent`.

- [ ] **Step 4: Run test to verify GREEN**

Run: `npm test -- tests/ui/listing-card.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add src/components tests/ui/listing-card.test.tsx
git commit -m "feat: add public listing components"
```

## Task 5: Public Pages

**Files:**
- Create/Modify: `app/page.tsx`
- Create: `app/listings/page.tsx`
- Create: `app/listings/[id]/page.tsx`
- Create: `app/submit/page.tsx`
- Create: `app/submit/sublet/page.tsx`
- Create: `app/submit/monthly-transition/page.tsx`
- Create: `app/submit/village-apartment/page.tsx`
- Create: `app/tenant-intent/page.tsx`
- Create: `app/authorization/page.tsx`

- [ ] **Step 1: Implement public route pages**

Build pages from `docs/information-architecture.md` and `docs/wireframes.md`.

Required public behavior:

- Home has two primary actions: `我要找房` and `我要发布房源`.
- Listings page shows filters and listing cards.
- Listing detail page shows fee table before general description.
- Submit page shows three listing type cards with materials and rejection rules.
- Each submit detail page renders the corresponding form sections as static MVP form fields.
- Tenant intent page renders the demand form.
- Authorization page explains authorized fields, hidden fields, authorization duration, and withdrawal.

- [ ] **Step 2: Build check**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Commit**

Run:

```bash
git add app src/components
git commit -m "feat: add public mvp pages"
```

## Task 6: Admin Pages

**Files:**
- Create: `src/domain/admin-fixtures.ts`
- Create: `src/components/AdminLayout.tsx`
- Create: `src/components/AdminTable.tsx`
- Create: `app/admin/page.tsx`
- Create: `app/admin/reviews/page.tsx`
- Create: `app/admin/listings/page.tsx`
- Create: `app/admin/leads/page.tsx`
- Create: `app/admin/publishers/page.tsx`
- Create: `app/admin/authorizations/page.tsx`
- Create: `app/admin/complaints/page.tsx`
- Create: `app/admin/reports/page.tsx`

- [ ] **Step 1: Implement admin fixtures and table primitives**

Create admin data for:

- Overview metrics.
- Pending review rows.
- Lead rows.
- Publisher rows.
- Authorization rows.
- Complaint rows.
- Hermes report items.

Create `AdminLayout` with left navigation from `adminRoutes`.

Create `AdminTable` as a simple typed display component that renders column headers and rows.

- [ ] **Step 2: Implement admin route pages**

Required admin behavior:

- Overview shows today metrics and Hermes待处理事项.
- Reviews shows material status, authorization status, verification level, listing status, and actions.
- Listings shows filter chips and status history summaries.
- Leads shows lead status and follow-up controls as non-submitting buttons.
- Publishers shows submitted, published,成交,投诉,黑名单状态.
- Authorizations shows scope, source, expiry, evidence link.
- Complaints shows complaint type, severity, status, and manual action buttons.
- Reports shows Hermes daily report sections.

- [ ] **Step 3: Build check**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 4: Commit**

Run:

```bash
git add app/admin src/domain/admin-fixtures.ts src/components/AdminLayout.tsx src/components/AdminTable.tsx
git commit -m "feat: add admin operations pages"
```

## Task 7: E2E Smoke Tests

**Files:**
- Create: `tests/e2e/mvp-smoke.spec.ts`

- [ ] **Step 1: Write smoke test**

Create `tests/e2e/mvp-smoke.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("公开站点关键路径可用", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "我要找房" })).toBeVisible();
  await page.getByRole("link", { name: "我要找房" }).click();
  await expect(page).toHaveURL(/\/listings/);
  await expect(page.getByText("验真")).toBeVisible();
  await page.getByRole("link", { name: /查看详情/ }).first().click();
  await expect(page.getByText("费用清单")).toBeVisible();
  await expect(page.getByRole("link", { name: /提交意向/ })).toBeVisible();
});

test("运营后台关键页面可用", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByText("运营概览")).toBeVisible();
  await page.getByRole("link", { name: "审核" }).click();
  await expect(page).toHaveURL(/\/admin\/reviews/);
  await expect(page.getByText("材料状态")).toBeVisible();
});
```

- [ ] **Step 2: Run E2E test**

Run: `npm run test:e2e`

Expected: PASS on desktop and mobile projects.

- [ ] **Step 3: Commit**

Run:

```bash
git add tests/e2e/mvp-smoke.spec.ts playwright.config.ts
git commit -m "test: add mvp smoke coverage"
```

## Task 8: Final Verification

**Files:**
- Modify: no product files unless a verification failure requires a fix.

- [ ] **Step 1: Run unit tests**

Run: `npm test`

Expected: PASS.

- [ ] **Step 2: Run build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Run E2E tests**

Run: `npm run test:e2e`

Expected: PASS.

- [ ] **Step 4: Inspect git status**

Run: `git status --short`

Expected: no uncommitted changes.

## Self-Review Notes

- Spec coverage: plan covers public site, three submission flows, listing detail trust/fee/risk hierarchy, tenant intent, admin ledgers, Hermes boundaries, route structure, and validation metrics.
- Scope control: no database, no auth, no payment, no signing, no crawler, no automated external messaging.
- Type consistency: use camelCase TypeScript fields matching PRD data concepts; public summaries intentionally exclude contact and authorization evidence fields.
