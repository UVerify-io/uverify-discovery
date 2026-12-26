import { test as base, expect } from '@playwright/test';

export const HELLO_WORLD_HASH =
  'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e';
export const CERTIFIED_HASH = 'ab'.repeat(32);

interface Api {
  isDown: boolean;
}

/**
 * Replaces every external service, so an outage there cannot fail a pull
 * request. Fails the test if the page throws or React reports an error.
 */
export const test = base.extend<{ api: Api }>({
  api: [
    async ({ page }, provide) => {
      const api: Api = { isDown: false };
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        const isFailedRequest = message
          .text()
          .includes('Failed to load resource');
        if (message.type() === 'error' && !isFailedRequest) {
          errors.push(message.text());
        }
      });

      await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
      await page.route('https://api.uverify.io/**', (route) => {
        if (api.isDown) return route.abort();
        const url = route.request().url();
        const headers = { 'access-control-allow-origin': '*' };
        if (url.endsWith('/statistic/certificate/by-category')) {
          return route.fulfill({
            headers,
            json: { 'Cross-Chain Attestation': 9000, Identity: 1000 },
          });
        }
        if (url.endsWith('/statistic/tx-fees')) {
          return route.fulfill({ headers, body: '5000000000' });
        }
        if (url.endsWith(`/verify/${CERTIFIED_HASH}`)) {
          return route.fulfill({ headers, json: [{ hash: CERTIFIED_HASH }] });
        }
        return route.fulfill({ headers, status: 404 });
      });

      await provide(api);
      expect(errors, 'errors in the browser console').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
