import { test, expect } from '@playwright/test';

test('setting a route clears the signal', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Route to Upper' }).click();
  await expect(page.locator('#signal')).toHaveAttribute('data-aspect', 'green');
});

test('a correctly routed train scores a point', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Route to Upper' }).click();
  await expect(page.locator('#score')).toHaveText('1', { timeout: 40_000 });
});