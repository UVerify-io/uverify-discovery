import { expect, test } from './fixtures';

test('live statistics are shown', async ({ page }) => {
  await page.goto('/');
  const statistics = page.locator('section#statistics');
  await expect(statistics).toContainText('10,000');
  await expect(statistics).toContainText('9,000');
  await expect(statistics).toContainText('Live · Cardano mainnet');
});

test('an API outage shows the last known count', async ({ page, api }) => {
  api.isDown = true;
  await page.goto('/');
  const statistics = page.locator('section#statistics');
  await expect(statistics).toContainText('600,000+');
  await expect(statistics).toContainText(
    'Live statistics are not available right now.',
  );
  await expect(statistics).not.toContainText('Live ·');
});
