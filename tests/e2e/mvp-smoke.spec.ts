import { expect, test } from "@playwright/test";

test("公开站点关键路径可用", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "我要找房" })).toBeVisible();
  await page.getByRole("link", { name: "我要找房" }).click();
  await expect(page).toHaveURL(/\/listings/);
  await expect(page.getByLabel("最低验真")).toBeVisible();
  await expect(page.getByText("验真 L2")).toBeVisible();
  await page.getByRole("link", { name: /查看详情/ }).first().click();
  await expect(page.getByText("费用清单")).toBeVisible();
  await expect(page.getByRole("link", { name: /提交意向/ })).toBeVisible();
});

test("找房页筛选可以改变结果并清空", async ({ page }) => {
  await page.goto("/listings");
  await page.getByLabel("区域").selectOption("大兴");
  await page.getByLabel("预算上限").fill("3000");
  await page.getByLabel("房源类型").selectOption("village_apartment");
  await page.getByRole("button", { name: "筛选" }).click();

  await expect(page).toHaveURL(/district=%E5%A4%A7%E5%85%B4/);
  await expect(page.getByText("亦庄区域公寓独卫开间")).toBeVisible();
  await expect(page.getByText("回龙观合租主卧个人转租")).not.toBeVisible();

  await page.getByRole("link", { name: "清空筛选" }).click();
  await expect(page).toHaveURL(/\/listings$/);
  await expect(page.getByText("回龙观合租主卧个人转租")).toBeVisible();
});

test("发布表单默认折叠补充信息以缩短首屏", async ({ page }) => {
  await page.goto("/submit/sublet");

  await expect(page.locator("details.formDetails").first()).not.toHaveAttribute("open", "");
  await expect(page.getByText("补充信息")).toBeVisible();
  await expect(page.getByLabel("联系人")).toBeVisible();
  await expect(page.getByLabel("房源标题")).not.toBeVisible();
});

test("发布表单在桌面并排、移动端单列且不横向溢出", async ({ page }, testInfo) => {
  await page.goto("/submit/sublet");

  const contactBox = await page.getByLabel("联系人").boundingBox();
  const phoneBox = await page.getByRole("textbox", { name: "联系方式" }).boundingBox();

  expect(contactBox).not.toBeNull();
  expect(phoneBox).not.toBeNull();

  if (testInfo.project.name === "desktop") {
    expect(Math.abs((contactBox?.y ?? 0) - (phoneBox?.y ?? 0))).toBeLessThan(12);
    expect(phoneBox?.x ?? 0).toBeGreaterThan((contactBox?.x ?? 0) + 40);
  } else {
    expect(phoneBox?.y ?? 0).toBeGreaterThan((contactBox?.y ?? 0) + (contactBox?.height ?? 0));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

test("公开页面提供稳定返回入口", async ({ page }) => {
  await page.goto("/listings");
  await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");

  await page.goto("/submit");
  await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");

  await page.goto("/tenant-intent");
  await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");

  await page.goto("/authorization");
  await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");

  await page.goto("/submit/sublet");
  await expect(page.getByRole("link", { name: "返回发布类型" })).toHaveAttribute("href", "/submit");

  await page.goto("/submit/monthly-transition");
  await expect(page.getByRole("link", { name: "返回发布类型" })).toHaveAttribute("href", "/submit");

  await page.goto("/submit/village-apartment");
  await expect(page.getByRole("link", { name: "返回发布类型" })).toHaveAttribute("href", "/submit");

  await page.goto("/listings");
  await page.getByRole("link", { name: /查看详情/ }).first().click();
  await expect(page.getByRole("link", { name: "返回找房" })).toHaveAttribute("href", "/listings");

  await page.goto("/submit/success?type=lead&id=test");
  await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");
});

test("运营后台关键页面可用", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByText("运营概览")).toBeVisible();
  await page.getByRole("link", { name: "审核" }).click();
  await expect(page).toHaveURL(/\/admin\/reviews/);
  await expect(page.getByRole("columnheader", { name: "授权状态" })).toBeVisible();
});

test("房源提交后进入后台待审核台账", async ({ page }, testInfo) => {
  const title = `E2E 过渡月租 ${testInfo.project.name} ${Date.now()}`;

  await page.goto("/submit/monthly-transition");
  await page.getByLabel("B 端主体名称").fill("E2E 测试租赁企业");
  await page.getByLabel("联系人").fill("测试运营");
  await page.getByLabel("联系方式").fill(`13${Date.now().toString().slice(-9)}`);
  await page.getByText("补充信息").click();
  await page.getByLabel("房源标题").fill(title);
  await page.getByLabel("区域").fill("朝阳");
  await page.getByLabel("位置范围").fill("望京测试位置");
  await page.getByLabel("月租").fill("6200");
  await page.getByLabel("押金").fill("6200");
  await page.getByLabel("最短租期（不少于 30 天）").fill("30");
  await page.getByLabel("可入住日期").fill("2026-06-01");
  await page.getByLabel("付款方式").fill("押一付一");
  await page.getByLabel("允许平台公开展示已授权信息，确认不发布日租或旅游住宿。").check();
  await page.getByRole("button", { name: "提交审核" }).click();

  await expect(page).toHaveURL(/\/submit\/success/);
  await expect(page.getByText("已进入待审核队列")).toBeVisible();
  await page.getByRole("link", { name: "查看后台记录" }).click();
  await expect(page.getByText(title)).toBeVisible();
  await expect(page.locator("form").filter({ hasText: title }).getByRole("combobox").first()).toHaveValue("pending_review");
});

test("求租意向提交后进入后台线索台账", async ({ page }, testInfo) => {
  const name = `E2E 求租者 ${testInfo.project.name} ${Date.now()}`;

  await page.goto("/tenant-intent");
  await page.getByLabel("称呼").fill(name);
  await page.getByRole("textbox", { name: "联系方式" }).fill(`15${Date.now().toString().slice(-9)}`);
  await page.getByLabel("预算范围").fill("3500-4000");
  await page.getByLabel("期望区域").fill("昌平");
  await page.getByLabel("期望入住日期").fill("2026-06-03");
  await page.getByLabel("期望租期").fill("3 个月");
  await page.getByLabel("看房时间偏好").fill("周末");
  await page.getByLabel("同意平台根据本次需求联系我，不公开我的联系方式。").check();
  await Promise.all([
    page.waitForURL(/\/submit\/success/),
    page.locator("form").evaluate((form) => (form as HTMLFormElement).requestSubmit())
  ]);

  await expect(page.getByText("运营会先确认房源状态")).toBeVisible();
  await page.getByRole("link", { name: "查看后台记录" }).click();
  await expect(page.getByText(name)).toBeVisible();
  await expect(page.locator("form").filter({ hasText: name }).getByRole("combobox").first()).toHaveValue("new");
});
