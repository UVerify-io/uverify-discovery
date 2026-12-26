import { expect, test } from './fixtures';

const SECTIONS = [
  'about',
  'fingerprint',
  'statistics',
  'use-cases',
  'features',
  'developer',
  'roadmap',
  'blog',
  'impress',
];

test('landing page shows every section without horizontal overflow', async ({
  page,
}) => {
  await page.goto('/');
  for (const id of SECTIONS) {
    const section = page.locator(`section#${id}`);
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole('heading').first()).toBeVisible();
    await expect(section.locator('> .section-animate')).toHaveCSS(
      'opacity',
      '1',
    );
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('styles are applied', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('section#about');
  await expect(hero).toHaveCSS('background-image', /gradient/);
  await expect(hero.getByRole('heading', { level: 1 })).toHaveCSS(
    'font-weight',
    '800',
  );
  const certify = await hero
    .getByRole('link', { name: 'Certify a file' })
    .boundingBox();
  const verify = await hero
    .getByRole('link', { name: 'Verify a file' })
    .boundingBox();
  expect(certify?.height).toBe(48);
  expect(verify?.width).toBe(certify?.width);
});

test('blog overview leads to an article', async ({ page }) => {
  await page.goto('/blog/');
  await page.locator('a[href^="/blog/"]:not([href$=".xml"])').first().click();
  await expect(page).toHaveURL(/\/blog\/[a-z0-9-]+/);
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveCount(1);
  const text = await title.innerText();
  expect(text).not.toBe('');
  // The first visit was a client-side navigation, this one loads the prerendered page
  await page.reload();
  await expect(title).toHaveText(text);
});

test('prerendered pages and files for crawlers exist', async ({ request }) => {
  const home = await (await request.get('/')).text();
  expect(home).toContain('Prove authenticity.');
  for (const path of [
    '/privacy-policy/',
    '/terms-of-use/',
    '/sitemap.xml',
    '/blog/rss.xml',
    '/llms.txt',
    '/robots.txt',
    '/roadmap.json',
  ]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
