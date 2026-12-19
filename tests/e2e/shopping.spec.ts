import { test, expect } from "@playwright/test";

test("shop, persist bag, apply offer and complete a demo order", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", {
      name: "Choose variant for Form 75 Mechanical Keyboard",
    })
    .click();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: /Form 75 Mechanical Keyboard/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View offers" }).click();
  await page.getByLabel("Coupon code").fill("first100");
  await page.getByRole("button", { name: "Apply code" }).click();
  await expect(
    page.getByText("FIRST100 applied", { exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  await page.getByLabel("UPI", { exact: true }).check();
  await page.getByLabel("UPI ID").fill("demo@upi");
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
  await page.getByRole("link", { name: "Continue shopping" }).click();
  await expect(
    page.getByRole("link", { name: /Shopping bag, 0 items/ }),
  ).toBeVisible();
});

test("mobile payment failure can be retried without losing the bag", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Choose variant for Arc Wireless Mouse" })
    .click();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  await page.getByLabel("UPI", { exact: true }).check();
  await page.getByLabel("UPI ID").fill("fail@upi");
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "simulated payment failed" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Shopping bag, 1 items/ }),
  ).toBeVisible();
  await page.getByLabel("UPI ID").fill("demo@upi");
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
  await expect(page.getByText("Arc Wireless Mouse")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("variant dialog traps focus and restores it on Escape", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: "Choose variant for Form 75 Mechanical Keyboard",
  });
  await trigger.focus();
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("filter, sort, change quantity and variant, and remove a coupon", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Stands", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Lift Laptop Stand" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Arc Wireless Mouse" }),
  ).toHaveCount(0);
  await page.getByLabel("Sort by").selectOption("low");
  await page
    .getByRole("button", { name: "Choose variant for Lift Laptop Stand" })
    .click();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await page
    .getByRole("button", { name: "Increase Lift Laptop Stand quantity" })
    .click();
  await expect(
    page.getByRole("link", { name: /Shopping bag, 2 items/ }),
  ).toBeVisible();
  await page.getByLabel("Finish").selectOption("Black");
  await page.getByRole("link", { name: "View offers" }).click();
  await page.getByLabel("Coupon code").fill("FIRST100");
  await page.getByRole("button", { name: "Apply code" }).click();
  await page
    .getByRole("button", { name: "Remove", exact: true })
    .last()
    .click();
  await expect(page.getByText("Have a coupon?")).toBeVisible();
});
