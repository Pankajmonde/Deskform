import { test, expect } from '@playwright/test';

test('shop, persist bag, apply offer and complete a demo order', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Choose variant for Form 75 Mechanical Keyboard' }).click();
  await page.getByRole('button', { name: /Add to bag/ }).click();
  await page.getByRole('link', { name: /Shopping bag, 1 items/ }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: /Form 75 Mechanical Keyboard/ })).toBeVisible();
  await page.getByRole('link', { name: 'View offers' }).click();
  await page.getByLabel('Coupon code').fill('first100');
  await page.getByRole('button', { name: 'Apply code' }).click();
  await expect(page.getByText('FIRST100 applied', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Continue to checkout' }).click();
  await page.getByLabel('UPI', { exact: true }).check();
  await page.getByLabel('UPI ID').fill('demo@upi');
  await page.getByRole('button', { name: /^Pay / }).click();
  await expect(page.getByText('ORDER CONFIRMED')).toBeVisible();
  await page.getByRole('link', { name: 'Continue shopping' }).click();
  await expect(page.getByRole('link', { name: /Shopping bag, 0 items/ })).toBeVisible();
});
