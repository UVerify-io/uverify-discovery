import { CERTIFIED_HASH, expect, HELLO_WORLD_HASH, test } from './fixtures';

// With reduced motion the page skips the demo and the tool is ready at once
test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('text becomes a fingerprint with a certificate and a short link', async ({
  page,
}) => {
  await page.goto('/#fingerprint');
  await page.locator('#fingerprint-content').fill('Hello World');
  await expect(page.locator('#fingerprint-hash')).toHaveValue(HELLO_WORLD_HASH);
  await expect(
    page.getByRole('link', { name: 'Verify', exact: true }),
  ).toHaveAttribute(
    'href',
    `https://app.uverify.io/verify/${HELLO_WORLD_HASH}`,
  );
  await expect(
    page.getByRole('link', { name: 'go.uverify.io/RXYWODQzXG' }),
  ).toHaveAttribute('href', 'https://go.uverify.io/RXYWODQzXG');
});

test('a file becomes a fingerprint', async ({ page }) => {
  await page.goto('/#fingerprint');
  await page.locator('#fingerprint input[type=file]').setInputFiles({
    name: 'hello.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Hello World'),
  });
  await expect(page.getByText('hello.txt')).toBeVisible();
  await expect(page.locator('#fingerprint-hash')).toHaveValue(HELLO_WORLD_HASH);
});

test('only certified fingerprints get a short link', async ({ page }) => {
  await page.goto('/#fingerprint');
  await page.locator('#fingerprint-hash').fill('cd'.repeat(32));
  await expect(page.getByText('Not certified yet.')).toBeVisible();
  await page.locator('#fingerprint-hash').fill(CERTIFIED_HASH);
  await expect(
    page.getByRole('link', { name: /^go\.uverify\.io/ }),
  ).toBeVisible();
});

test('a linked fingerprint is filled in and scrolled into view', async ({
  page,
}) => {
  await page.goto(`/?hash=${HELLO_WORLD_HASH}`);
  await expect(page.locator('#fingerprint-hash')).toHaveValue(HELLO_WORLD_HASH);
  await expect(page.locator('#fingerprint-hash')).toBeInViewport();
});

test.describe('with animations', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('the demo ends with a verified fingerprint', async ({ page }) => {
    await page.goto('/#fingerprint');
    const tool = page.locator('section#fingerprint');
    await expect(tool.getByText('Calculating…')).toBeVisible({
      timeout: 15_000,
    });
    await expect(tool.getByText('Verified', { exact: true })).toBeVisible();
    await expect(
      tool.getByRole('button', { name: 'Choose a file' }),
    ).toBeVisible({
      timeout: 10_000,
    });
  });
});
