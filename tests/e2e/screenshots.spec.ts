import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";

for (const size of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`capture ${size.name} screens`, async ({ page }) => {
    mkdirSync("screenshots", { recursive: true });
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("/");
    await page.locator("img").evaluateAll((images) =>
      Promise.all(
        images.map((image) => {
          image.loading = "eager";
          return image.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                image.onload = () => resolve();
                image.onerror = () => resolve();
              });
        }),
      ),
    );
    await page.screenshot({
      path: `screenshots/${size.name}-listing.png`,
      fullPage: true,
      animations: "disabled",
    });
    await page
      .getByRole("button", { name: "Choose variant for Arc Wireless Mouse" })
      .click();
    await page.getByRole("button", { name: /Add to bag/ }).click();
    await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
    await page.screenshot({
      path: `screenshots/${size.name}-bag.png`,
      fullPage: true,
      animations: "disabled",
    });
    await page.getByRole("link", { name: "View offers" }).click();
    await page.screenshot({
      path: `screenshots/${size.name}-coupons.png`,
      fullPage: true,
      animations: "disabled",
    });
    await page.getByRole("link", { name: "Back to bag" }).click();
    await page.getByRole("link", { name: "Continue to checkout" }).click();
    await page.screenshot({
      path: `screenshots/${size.name}-checkout.png`,
      fullPage: true,
      animations: "disabled",
    });
    await page.getByLabel("UPI", { exact: true }).check();
    await page.getByLabel("UPI ID").fill("demo@upi");
    await page.getByRole("button", { name: /^Pay / }).click();
    await page.getByText("ORDER CONFIRMED").waitFor();
    await page.screenshot({
      path: `screenshots/${size.name}-success.png`,
      fullPage: true,
      animations: "disabled",
    });
  });
}
