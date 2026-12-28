import { test, expect, routes, loadPictures } from './base';

const screens: [string, number, number][] = [
  ['small phone', 320, 568], ['phone', 360, 800], ['phone', 390, 844], ['large phone', 430, 932], ['phone on its side', 844, 390],
  ['between', 600, 900], ['between', 700, 900], ['tablet', 768, 1024], ['tablet', 820, 1180], ['tablet', 912, 1368], ['tablet on its side', 1180, 820],
  ['small laptop', 1024, 768], ['small laptop', 1100, 800], ['laptop', 1280, 720], ['laptop', 1366, 768], ['desktop', 1440, 900],
  ['desktop', 1920, 1080], ['large desktop', 2560, 1440], ['ultrawide', 3440, 1440],
];
// The full matrix runs in Chromium. The other engines take one size from each class
const few = new Set([320, 390, 820, 844, 1024, 1440, 3440]);

for (const [name, width, height] of screens) {
  test(`${name}, ${width} by ${height}`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && !few.has(width), 'covered in Chromium');
    test.slow();
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of routes) {
      await page.goto(path);
      await loadPictures(page);
      const found = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const clipped = (el: Element) => {
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflowX)) return true;
          return false;
        };
        const shown = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.sr-only,[aria-hidden=true],dialog:not([open]),.hp,.skip');
        const label = (el: Element) => `${el.tagName} ${(el.textContent ?? '').trim().slice(0, 40)}`;
        const text = [...document.querySelectorAll('h1,h2,h3,p,a,button,label,input,select,textarea,dd,dt,th,td')].filter(shown);
        return {
          sideways: document.documentElement.scrollWidth - w,
          outside: text.filter((el) => { const r = el.getBoundingClientRect(); return r.width > 1 && (r.left < -1 || r.right > w + 1) && (el.matches('h1,h2,h3,.btn') || !clipped(el)); }).map(label),
          cut: text.filter((el) => el.matches('h1,h2,h3,.btn') && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'inline').map(label),
          tiny: text.filter((el) => el.textContent!.trim() && parseFloat(getComputedStyle(el).fontSize) < 11.5).map(label),
          // WCAG 2.2, 2.5.8: 24 by 24, links inside sentences excepted
          small: text.filter((el) => el.matches('button,a:not(p a):not(dd a):not(td a):not(th a):not(h2 a):not(h3 a)') && !el.matches('[tabindex="-1"]'))
            .filter((el) => { const r = el.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).map(label),
        };
      });
      expect.soft(found, `/${path}`).toEqual({ sideways: 0, outside: [], cut: [], tiny: [], small: [] });
    }
  });
}

test('text at 200% does not push the page sideways', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 480 });
  for (const path of ['', 'music/', 'contact/', 'work/orbital-periapsis/']) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html{font-size:200%!important}' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});
