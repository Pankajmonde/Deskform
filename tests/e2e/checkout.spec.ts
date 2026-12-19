import { test, expect, type Page } from "@playwright/test";

async function checkout(page: Page, product = "Arc Wireless Mouse") {
  await page.goto("/");
  await page
    .getByRole("button", { name: `Choose variant for ${product}` })
    .click();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await page.getByRole("link", { name: /Continue to checkout/ }).click();
}

for (const brand of ["Visa", "Mastercard", "RuPay"]) {
  test(`complete checkout with the ${brand} demo card`, async ({ page }) => {
    await checkout(page);
    await page.getByLabel("Card", { exact: true }).check();
    await page.getByRole("button", { name: `Autofill ${brand}` }).click();
    await page.getByRole("button", { name: /^Pay / }).click();
    await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
    await expect(page.getByText("Card", { exact: true })).toBeVisible();
    const saved = await page.evaluate(() =>
      localStorage.getItem("deskform-v1"),
    );
    expect(saved).not.toContain("4111111111111111");
    expect(saved).not.toContain("5555555555554444");
    expect(saved).not.toContain("6070000000000004");
    expect(saved?.toLowerCase()).not.toContain("cvv");
  });
}

test("net banking requires a bank and completes a mock order", async ({
  page,
}) => {
  await checkout(page);
  await page.getByLabel("Net banking", { exact: true }).check();
  await expect(page.getByRole("button", { name: /^Pay / })).toBeDisabled();
  await page.getByLabel("Select your demo bank").selectOption("HDFC Bank");
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
});

test("cash on delivery shows amount due and blocks orders at or above the limit", async ({
  page,
}) => {
  await checkout(page);
  await page.getByLabel("Cash on delivery", { exact: true }).check();
  await page.getByRole("button", { name: /^Place order/ }).click();
  await expect(page.getByText("DUE ON DELIVERY")).toBeVisible();
  await page.getByRole("link", { name: "Continue shopping" }).click();
  await page
    .getByRole("button", {
      name: "Choose variant for Form 75 Mechanical Keyboard",
    })
    .click();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await page.getByRole("link", { name: /Continue to checkout/ }).click();
  await expect(page.getByLabel(/Cash on delivery/)).toBeDisabled();
});

test("repeated clicks create one immutable order and cannot pay again", async ({
  page,
}) => {
  await checkout(page);
  await page.getByLabel("UPI", { exact: true }).check();
  await page.getByLabel("UPI ID").fill("demo@upi");
  await page.getByRole("button", { name: /^Pay / }).dblclick({ delay: 50 });
  await expect(page.getByText("ORDER CONFIRMED")).toBeVisible();
  const id = await page.locator(".receipt-grid strong").first().textContent();
  await page.reload();
  await expect(page.locator(".receipt-grid strong").first()).toHaveText(id!);
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/success$/);
});

test("address validation blocks invalid PIN and supports cancel", async ({ page }) => {
  await checkout(page);
  await page.getByRole("button", { name: "Edit / add" }).click();
  await page.getByLabel("PIN code").fill("123");
  await page.getByRole("button", { name: "Save demo address" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "six-digit PIN" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("411001")).toBeVisible();
});

test("invalid and expired coupons show specific errors", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Choose variant for Arc Wireless Mouse" }).click();
  await page.getByRole("button", { name: /Add to bag/ }).click();
  await page.getByRole("link", { name: /Shopping bag, 1 items/ }).click();
  await page.getByRole("link", { name: "View offers" }).click();
  await page.getByLabel("Coupon code").fill("missing");
  await page.getByRole("button", { name: "Apply code" }).click();
  await expect(page.getByRole("alert")).toContainText("not recognised");
  await page.getByLabel("Coupon code").fill("old100");
  await page.getByRole("button", { name: "Apply code" }).click();
  await expect(page.getByRole("alert")).toContainText("expired");
});
