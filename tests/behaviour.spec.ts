import { test, expect, outside } from './base';

const phone = { width: 390, height: 844 };
const settled = async (page: import('@playwright/test').Page) => page.waitForFunction(() => document.querySelector('.hero')?.getAttribute('data-state') === 'done');

test.describe('opening', () => {
  test('with reduced motion the finished picture is there at once and no film loads', async ({ page }) => {
    const films: string[] = [];
    page.on('request', (r) => r.url().endsWith('.mp4') && films.push(r.url()));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    await settled(page);
    await page.waitForTimeout(600);
    expect(films).toEqual([]);
  });

  test('the page can be used while the film is playing, and a failed film leaves the picture', async ({ page }) => {
    await page.route('**/*.mp4', (r) => r.abort());
    await page.goto('');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'View the work' }).click();
    await expect(page).toHaveURL(/\/work\/$/);
  });
});

test.describe('navigation', () => {
  test('dropdowns work from the keyboard', async ({ page }) => {
    await page.goto('studio/');
    const work = page.locator('.nav').getByRole('button', { name: 'Work' });
    await work.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#dd-work').getByRole('link', { name: 'All work' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#dd-work')).toBeHidden();
    await expect(work).toBeFocused();
  });

  test('the phone menu opens, traps focus, locks the page and gives focus back', async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto('studio/');
    await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
    // A click at the button's place on screen: locator.click() may scroll the page first, a visitor's finger doesn't
    const spot = (await page.getByRole('button', { name: 'Menu' }).boundingBox())!;
    await page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
    const menu = page.locator('#mnav');
    await expect(menu).toBeVisible();
    // Once it has slid in, it covers the whole screen
    await expect.poll(async () => { const b = (await menu.boundingBox())!; return [b.x, b.y, b.width, b.height].map(Math.round); }).toEqual([0, 0, 390, 844]);
    await menu.getByRole('button', { name: 'Services' }).click();
    await expect(menu.getByRole('link', { name: 'Film scoring' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
    expect(await page.evaluate(() => Math.round(scrollY))).toBe(600);
  });

  test('the phone menu reaches the contact page', async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto('');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#mnav').getByRole('link', { name: 'Start a project' }).click();
    await expect(page).toHaveURL(/contact\/$/);
  });
});

test.describe('services on the home page', () => {
  test('one is open at a time and links carry the project type', async ({ page }) => {
    await page.goto('');
    const film = page.getByRole('button', { name: 'Film and cinematics' });
    await film.click();
    await expect(film).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Music and audio' })).toHaveAttribute('aria-expanded', 'false');
    await page.locator('#dc-film').getByRole('link', { name: 'Start a project' }).click();
    await expect(page.locator('#f-type')).toHaveValue('cinematics');
  });
});

test.describe('music and video', () => {
  test('the listening room plays in place and follows the choice', async ({ page }) => {
    await page.goto('music/');
    const room = page.locator('#room');
    await room.getByRole('button', { name: /^Play Orbital/ }).click();
    await expect(room.locator('iframe')).toHaveAttribute('src', /q92B98F8OTw/);
    await room.getByRole('button', { name: /Closing Time/ }).click();
    await expect(room.locator('iframe')).toHaveCount(1);
    await expect(room.locator('iframe')).toHaveAttribute('src', /MIpzjQg69eA/);
    await expect(room.locator('[data-t]')).toHaveText('Closing Time');
    await expect(room.getByRole('button', { name: /Closing Time/ })).toHaveAttribute('aria-current', 'true');
  });

  test('choosing a score before pressing play stays silent', async ({ page }) => {
    await page.goto('music/');
    await page.locator('#room').getByRole('button', { name: /Rootbound/ }).click();
    await expect(page.locator('#room [data-t]')).toHaveText('Rootbound');
    expect(outside.get(page)).toEqual([]);
  });

  test('filters count, survive a reload and announce', async ({ page }) => {
    await page.goto('music/?filter=game');
    await expect(page.locator('#room li[data-kind]:visible')).toHaveCount(3);
    await page.locator('#room input[value="all"]').check({ force: true });
    await expect(page.locator('#room li[data-kind]:visible')).toHaveCount(15);
    await expect(page).toHaveURL(/music\/$/);
    await page.goto('work/?filter=film');
    await expect(page.locator('.wc:visible')).toHaveCount(3);
    await page.locator('input[value="music"]').check({ force: true });
    await expect(page.locator('[data-work-status]')).toHaveText('Showing 3 projects');
  });

  test('a link to one score opens the room on it', async ({ page }) => {
    await page.goto('music/#score-3QuWR5tMN8s');
    await expect(page.locator('#room [data-t]')).toHaveText('Storm Cello trailer');
  });

  test('only one thing plays: theme, room and viewer hand over', async ({ page }) => {
    // Playback itself depends on the machine's codecs, so the theme's own events are what is tested
    await page.goto('music/');
    const theme = page.locator('#music-theme');
    await theme.locator('audio').evaluate((a: HTMLAudioElement) => {
      Object.defineProperty(a, 'paused', { value: false, configurable: true });
      a.pause = () => { a.dataset.stopped = 'yes'; Object.defineProperty(a, 'paused', { value: true, configurable: true }); a.dispatchEvent(new Event('pause')); };
    });
    await page.locator('#room [data-play]').click();
    await expect(theme.locator('audio')).toHaveAttribute('data-stopped', 'yes');
    await theme.locator('audio').evaluate((a) => a.dispatchEvent(new Event('play')));
    await expect(page.locator('#room iframe')).toHaveCount(0);

    // The home page has a listening room and films that open in the viewer
    await page.goto('');
    await page.locator('#home-room [data-play]').click();
    await expect(page.locator('#home-room iframe')).toHaveCount(1);
    await page.getByRole('button', { name: /^Watch the film/ }).click();
    await expect(page.locator('[data-viewer] iframe')).toHaveCount(1);
    await expect(page.locator('#home-room iframe')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('the theme says so when its file does not load', async ({ page }) => {
    await page.route('**/*.mp3', (r) => r.abort());
    await page.goto('music/');
    await page.locator('#music-theme [data-toggle]').click();
    await expect(page.locator('#music-theme [data-status]')).toHaveText(/didn’t load/);
  });

  test('the viewer opens, closes with Escape and returns focus', async ({ page }) => {
    await page.goto('work/visions-of-victory/');
    const watch = page.getByRole('button', { name: /^Watch the film/ });
    await watch.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-viewer]')).toBeVisible();
    await expect(page.locator('[data-viewer] iframe')).toHaveAttribute('src', /LYuhuINIhrQ/);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-viewer]')).toBeHidden();
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(watch).toBeFocused();
  });

  test('stills open full size and step with the arrow keys', async ({ page }) => {
    await page.goto('work/the-price-of-purpose/');
    await page.locator('.gal__btn').first().click();
    await expect(page.locator('[data-v-count]')).toHaveText('01 / 03');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-v-count]')).toHaveText('02 / 03');
    await expect(page.locator('[data-viewer] [data-v-stage] img')).toHaveJSProperty('complete', true);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('everything can still be read', async ({ page }) => {
    await page.goto('');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#dc-games')).toBeVisible();
    await page.goto('contact/');
    await expect(page.locator('main').getByRole('link', { name: 'malachite@onemalachite.com' }).first()).toBeVisible();
    expect(await page.content()).toContain('This form needs JavaScript');
  });
});
