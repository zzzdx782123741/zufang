import { expect, test } from "@playwright/test";

test("公开站点关键路径可用", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "我要找房" })).toBeVisible();
  await page.getByRole("link", { name: "我要找房" }).click();
  await expect(page).toHaveURL(/\/listings/);
  await expect(page.getByRole("button", { name: "验真" })).toBeVisible();
  await expect(page.getByText("验真 L2")).toBeVisible();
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
