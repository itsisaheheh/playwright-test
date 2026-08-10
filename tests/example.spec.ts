import { test, expect } from '@playwright/test';

test('managed user can login', async ({ page }) => {
  await page.goto('http://localhost:3000');

  await page
    .getByRole('button', { name: 'Get Started Now' })
    .click();

  await page
    .getByPlaceholder('Username')
    .fill(process.env.TEST_USERNAME!);

  await page
    .getByPlaceholder('Password')
    .fill(process.env.TEST_PASSWORD!);

  await page
    .getByRole('button', {
      name: 'Sign In',
      exact: true
    })
    .click();

  // Give Firebase/Firestore enough time
  await expect(
    page.getByRole('button', { name: /My Reports/i })
  ).toBeVisible({ timeout: 15000 });
});