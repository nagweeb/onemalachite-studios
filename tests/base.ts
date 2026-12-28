import { test as base, expect, type Page } from '@playwright/test';

export const routes = [
  '', 'music/', 'work/', 'work/the-price-of-purpose/', 'work/visions-of-victory/', 'work/orbital-periapsis/', 'work/brightwater/',
  'work/patterns/', 'work/tethergeist/', 'services/', 'studio/', 'contact/', 'privacy/', 'terms/',
];

/** Requests that left the site, so a test can check none did. */
export const outside = new WeakMap<Page, string[]>();

/**
 * Every test page is cut off from the internet: no inquiry is ever sent and no video is ever fetched.
 * YouTube's player is replaced with an empty page. Script errors fail the test.
 */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    const left: string[] = [];
    outside.set(page, left);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost)/, (route) => {
      const url = route.request().url();
      left.push(url);
      if (url.includes('youtube-nocookie.com/embed/')) return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' });
      return route.abort();
    });
    await use(page);
    expect(errors, 'script errors').toEqual([]);
  },
});
export { expect };

/** Brings every lazy picture in, the way scrolling through the page would. */
export async function loadPictures(page: Page) {
  return page.evaluate(async () => {
    const shown = [...document.images].filter((i) => i.getClientRects().length);
    for (const i of shown) i.loading = 'eager';
    await Promise.all(shown.map((i) => i.decode().catch(() => {})));
    return shown.filter((i) => !i.naturalWidth).map((i) => i.currentSrc || i.src);
  });
}
