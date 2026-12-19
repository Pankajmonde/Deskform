import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function audit(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
}

test("automated accessibility checks across the shopping flow", async ({
  page,
}) => {
  await page.goto("/");
  await audit(page);
  await page
    .getByRole("button", { name: "Choose variant for Arc Wireless Mouse" })
    .click();
  await audit(page);
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await audit(page);
  await page.getByRole("link", { name: "View offers" }).click();
  await audit(page);
  await page.getByRole("link", { name: "Back to bag" }).click();
  await page.getByRole("link", { name: /Continue to checkout/ }).click();
  await audit(page);
  await page.getByLabel("UPI", { exact: true }).check();
  await page.getByLabel("UPI ID").fill("demo@upi");
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
  await audit(page);
});
