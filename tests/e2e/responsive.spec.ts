import { test, expect } from "@playwright/test";

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`all screens fit within ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const check = async () =>
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    await page.goto("/");
    await check();
    await page
      .getByRole("button", { name: "Choose variant for Arc Wireless Mouse" })
      .click();
    await page.getByRole("button", { name: /Add to bag/ }).click();
    await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
    await check();
    await page.getByRole("link", { name: "View offers" }).click();
    await check();
    await page.getByRole("link", { name: "Back to bag" }).click();
    await page.getByRole("link", { name: /Continue to checkout/ }).click();
    await check();
    await page.getByLabel("UPI", { exact: true }).check();
    await page.getByLabel("UPI ID").fill("demo@upi");
    await page.getByRole("button", { name: /^Pay / }).click();
    await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
    await check();
  });
}
