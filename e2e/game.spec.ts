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

test('track sections light up when occupied', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#track-A')).toHaveAttribute('data-occupied', 'true');
  await expect(page.locator('#track-U')).toHaveAttribute('data-occupied', 'false');
});

test('clicking the signal then a line sets the route', async ({ page }) => {
  await page.goto('/');
  await page.locator('#signal').click();
  await page.locator('#exit-U').click();
  await expect(page.locator('#signal')).toHaveAttribute('data-aspect', 'green');
});

test('clicking a line alone does nothing', async ({ page }) => {
  await page.goto('/');
  await page.locator('#exit-U').click();
  await expect(page.locator('#signal')).toHaveAttribute('data-aspect', 'red');
  await expect(page.locator('#message')).toHaveText('Click the signal first');
});

test('the layout includes a Middle line', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Route to Middle' }).click();
  await expect(page.locator('#signal')).toHaveAttribute('data-aspect', 'green');
});

test('the timetable shows the first train', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#timetable')).toContainText('T1 to Upper, due 0:23');
});

test('the distant signal starts at yellow', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#distant')).toHaveAttribute('data-aspect', 'yellow');
});