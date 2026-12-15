import { test, expect } from '@playwright/test';

// See here how to get started:
// https://playwright.dev/docs/intro
test('visits the app root url', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero__title')).toContainText(
    'Todos os seus links numa página só'
  );
});

test('guest is redirected to the login page when opening a protected route', async ({ page }) => {
  await page.goto('/links');
  await expect(page).toHaveURL(/\/login/);
});
