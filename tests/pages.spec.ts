import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { test, expect, routes, outside, loadPictures } from './base';

const reelsOpen = /reelsOpen: boolean = true/.test(readFileSync('src/data/site.ts', 'utf8'));

test.describe('every page', () => {
  for (const path of routes) {
    test(`/${path}`, async ({ page }) => {
      const missing: string[] = [];
      page.on('response', (r) => r.status() >= 400 && missing.push(r.url()));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const res = await page.goto(path);
      expect(res!.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await loadPictures(page), 'pictures that did not load').toEqual([]);
      expect(missing, 'missing files').toEqual([]);
      expect(outside.get(page), 'requests to other sites before anyone asked for one').toEqual([]);
      expect(await page.evaluate(() => [document.cookie, localStorage.length])).toEqual(['', 0]);

      // Head: unique description, canonical, share picture, still hidden from search engines
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      expect((await page.locator('meta[name="description"]').getAttribute('content'))!.length).toBeGreaterThan(50);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      for (const block of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(block);

      const dom = await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
        const levels = [...document.querySelectorAll('h1,h2,h3,h4')].filter((h) => h.getClientRects().length).map((h) => Number(h.tagName[1]));
        return {
          twice: ids.filter((id, i) => ids.indexOf(id) !== i),
          broken: [...document.querySelectorAll('[aria-controls],[aria-labelledby],[aria-describedby]')].flatMap((e) =>
            ['aria-controls', 'aria-labelledby', 'aria-describedby'].flatMap((a) => (e.getAttribute(a) ?? '').split(' ').filter((id) => id && !document.getElementById(id))),
          ),
          skips: levels.filter((l, i) => i && l - levels[i - 1] > 1),
          unsafe: [...document.querySelectorAll<HTMLAnchorElement>('a[target=_blank]')].filter((a) => !a.rel.includes('noopener')).length,
        };
      });
      expect(dom).toEqual({ twice: [], broken: [], skips: [], unsafe: 0 });

      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }

  test('titles and descriptions are all different', async ({ page }) => {
    const seen = new Set<string>();
    for (const path of routes) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      for (const text of [await page.title(), await page.locator('meta[name="description"]').getAttribute('content')]) {
        expect(seen.has(text!), text!).toBe(false);
        seen.add(text!);
      }
    }
  });

  test('nothing links to the reels while they are offline', async ({ page }) => {
    test.skip(reelsOpen, 'the reels are back');
    for (const path of routes) {
      await page.goto(path);
      expect(await page.locator('a[href*="reelcrafter.com"], a[href*="#composer-reel"]').count(), path).toBe(0);
    }
  });

  test('every internal link and anchor leads somewhere', async ({ page, request, baseURL }) => {
    const links = new Set<string>();
    const ids = new Map<string, Set<string>>();
    for (const path of routes) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const here = await page.evaluate(() => ({
        hrefs: [...document.querySelectorAll('a')].map((a) => a.href),
        ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      }));
      ids.set(new URL(path, baseURL).pathname, new Set(here.ids));
      here.hrefs.filter((h) => h.startsWith(baseURL!)).forEach((h) => links.add(h));
    }
    const bad: string[] = [];
    for (const link of links) {
      const u = new URL(link);
      const known = ids.get(u.pathname);
      if (!known && !(await request.get(link)).ok()) bad.push(link);
      if (known && u.hash && !known.has(decodeURIComponent(u.hash.slice(1)))) bad.push(link);
    }
    expect(bad).toEqual([]);
    expect(links.size).toBeGreaterThan(40);
  });

  test('old section links still land on the home page', async ({ page }) => {
    await page.goto('');
    for (const id of ['purpose', 'work', 'projects', 'cinematics', 'music', 'services', 'studio', 'about', 'contact']) {
      await expect(page.locator(`#${id}`), id).toHaveCount(1);
    }
  });

  test('an unknown address gets the 404 page', async ({ page }) => {
    const res = await page.goto('no-such-page/');
    expect(res!.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/isn’t here/);
    await expect(page.getByRole('link', { name: 'Go to the home page' })).toBeVisible();
  });
});
