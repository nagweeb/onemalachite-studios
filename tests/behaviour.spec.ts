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
  test('one is open at a time and its link opens the form on that area, without choosing for the visitor', async ({ page }) => {
    await page.goto('');
    const film = page.getByRole('button', { name: 'Film and cinematics' });
    await film.click();
    await expect(film).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Music and audio' })).toHaveAttribute('aria-expanded', 'false');
    await page.locator('#dc-film').getByRole('link', { name: /^Start a project/ }).click();
    await expect(page).toHaveURL(/contact\/\?area=film/);
    const type = page.locator('#f-type');
    await expect(type).toHaveValue('');
    await expect(type.locator('option').first()).toHaveText(/^Choose a service in film/i);
    await expect(type.locator('optgroup').first()).toHaveAttribute('label', /film/i);
  });

  test('a link for one exact service does choose it', async ({ page }) => {
    await page.goto('contact/?type=film-scoring');
    await expect(page.locator('#f-type')).toHaveValue('film-scoring');
  });
});

/** A stand-in for YouTube's player that starts playing and answers play and pause, the way the real one reports itself. */
const player = `<!doctype html><title>player</title><script>
  let s = 1; const say = () => parent.postMessage(JSON.stringify({ event: 'infoDelivery', info: { currentTime: 12, playerState: s } }), '*');
  addEventListener('message', (e) => { const d = JSON.parse(e.data);
    if (d.func === 'pauseVideo') s = 2; else if (d.func === 'playVideo') s = 1; else if (d.event !== 'listening') return; say(); });
</script>`;

test.describe('music and video', () => {
  test('the listening room plays in place and follows the choice', async ({ page }) => {
    await page.goto('music/');
    const room = page.locator('#room');
    await room.locator('[data-play]').click();
    await expect(room.locator('iframe')).toHaveAttribute('src', /q92B98F8OTw/);
    await room.getByRole('button', { name: /Closing Time/ }).click();
    await expect(room.locator('iframe')).toHaveCount(1);
    await expect(room.locator('iframe')).toHaveAttribute('src', /MIpzjQg69eA/);
    await expect(room.locator('[data-t]')).toHaveText('Closing Time');
    await expect(room.getByRole('button', { name: /Closing Time/ })).toHaveAttribute('aria-current', 'true');
  });

  test('next and previous before playing stay silent and wrap around', async ({ page }) => {
    await page.goto('music/');
    const room = page.locator('#room');
    await expect(room.locator('[data-t]')).toHaveText('Orbital');
    await room.locator('[data-step="1"]').click();
    await expect(room.locator('[data-t]')).toHaveText('Activities of Daily Living');
    await room.locator('[data-step="-1"]').click();
    await room.locator('[data-step="-1"]').click();
    await expect(room.locator('[data-t]')).toHaveText('A Broken Man, reimagined');
    await expect(room.locator('[data-s]')).toHaveText('Ready to play');
    expect(outside.get(page)).toEqual([]);
  });

  test('pressing a score plays it, and says so only when the player does', async ({ page }) => {
    await page.route('https://www.youtube-nocookie.com/embed/**', (r) => r.fulfill({ contentType: 'text/html', body: player }));
    await page.goto('music/');
    const room = page.locator('#room');
    const row = room.locator('[data-track="MIpzjQg69eA"]');
    await expect(room.locator('[data-s]')).toHaveText('Ready to play');
    await row.click();
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
    await expect(row).toHaveAccessibleName(/^Pause Closing Time/);
    await row.click();
    await expect(room.locator('[data-s]')).toHaveText('Paused');
    await expect(room.locator('iframe')).toHaveCount(1);
    await row.click();
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
    await room.locator('[data-step="1"]').click();
    await expect(room.locator('[data-t]')).toHaveText('Grizzly Business');
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
    await expect(row).toHaveAccessibleName(/^Play Closing Time/);
  });

  test('previous and next keep their place when the score that plays is filtered out', async ({ page }) => {
    await page.route('https://www.youtube-nocookie.com/embed/**', (r) => r.fulfill({ contentType: 'text/html', body: player }));
    await page.goto('music/');
    const room = page.locator('#room');
    const title = room.locator('[data-t]');
    const orbital = async () => {
      await room.locator('input[value="all"]').check({ force: true });
      await room.locator('[data-track="q92B98F8OTw"]').click();
      await expect(room.locator('[data-s]')).toHaveText('Now playing');
      await room.locator('input[value="game"]').check({ force: true });
      await expect(title).toHaveText('Orbital');
    };
    await orbital();
    for (const name of ['Rootbound', 'Tiny Garden', 'TetherGeist', 'Rootbound']) {
      await room.locator('[data-step="-1"]').click();
      await expect(title).toHaveText(name);
    }
    await orbital();
    for (const name of ['TetherGeist', 'Tiny Garden', 'Rootbound', 'TetherGeist']) {
      await room.locator('[data-step="1"]').click();
      await expect(title).toHaveText(name);
    }
  });

  test('a player that never answers gets a message, a new try and a way to YouTube', async ({ page }) => {
    await page.clock.install();
    await page.goto('music/');
    const room = page.locator('#room');
    const help = room.locator('[data-help]');
    await room.locator('[data-play]').click();
    await expect(room.locator('[data-s]')).toHaveText('Loading the video');
    await expect(help).toBeHidden();
    await page.clock.runFor(8100);
    await expect(help).toContainText('taking longer than usual');
    await expect(help.getByRole('link', { name: /Watch on YouTube/ })).toHaveAttribute('href', /q92B98F8OTw/);
    await help.getByRole('button', { name: 'Try again' }).click();
    await expect(help).toBeHidden();
    await expect(room.locator('iframe')).toHaveCount(1);
    await expect(room.locator('[data-track="q92B98F8OTw"]')).toBeFocused();
    await page.clock.runFor(8100);
    await expect(help).toBeVisible();
    // Another score is a fresh start, and its link follows
    await room.locator('[data-step="1"]').click();
    await expect(help).toBeHidden();
    await expect(help.locator('[data-yt]')).not.toHaveAttribute('href', /q92B98F8OTw/);
  });

  test('a video YouTube refuses says so and leaves the link, and the next score still plays', async ({ page }) => {
    await page.route('https://www.youtube-nocookie.com/embed/**', (r) =>
      r.fulfill({ contentType: 'text/html', body: r.request().url().includes('q92B98F8OTw') ? player.replace("info: { currentTime: 12, playerState: s }", 'info: 150').replace('infoDelivery', 'onError') : player }),
    );
    await page.goto('music/');
    const room = page.locator('#room');
    await room.locator('[data-play]').click();
    await expect(room.locator('[data-help-text]')).toContainText('can’t be played here');
    await expect(room.locator('[data-s]')).toHaveText('Not playing');
    await expect(room.locator('iframe')).toHaveCount(0);
    await expect(room.getByRole('button', { name: 'Try again' })).toBeHidden();
    await room.locator('[data-step="1"]').click();
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
    await expect(room.locator('[data-help]')).toBeHidden();
  });

  test('without a connection it says so and plays once it is back', async ({ page }) => {
    await page.route('https://www.youtube-nocookie.com/embed/**', (r) => r.fulfill({ contentType: 'text/html', body: player }));
    await page.goto('music/');
    const room = page.locator('#room');
    await page.evaluate(() => Object.defineProperty(navigator, 'onLine', { value: false, configurable: true }));
    await room.locator('[data-play]').click();
    await expect(room.locator('[data-help-text]')).toContainText('offline');
    await page.evaluate(() => { Object.defineProperty(navigator, 'onLine', { value: true, configurable: true }); dispatchEvent(new Event('online')); });
    await expect(room.locator('[data-help-text]')).toContainText('back online');
    await room.getByRole('button', { name: 'Try again' }).click();
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
  });

  test('stepping quickly opens only the score someone settles on', async ({ page }) => {
    const opened: string[] = [];
    await page.route('https://www.youtube-nocookie.com/embed/**', (r) => { opened.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: player }); });
    await page.goto('music/');
    const room = page.locator('#room');
    await room.locator('[data-play]').click();
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
    await room.locator('[data-step="1"]').evaluate((b: HTMLButtonElement) => { for (let i = 0; i < 5; i++) b.click(); });
    await expect(room.locator('[data-t]')).toHaveText('Closing Time');
    await expect(room.locator('[data-s]')).toHaveText('Now playing');
    await expect(room.locator('iframe')).toHaveCount(1);
    await expect(room.locator('iframe')).toHaveAttribute('src', /MIpzjQg69eA/);
    expect(opened.length).toBeLessThanOrEqual(3);
  });

  test('the game trailer plays the studio’s own 1080p file, with captions and nothing from YouTube', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => /1080p\.mp4$/.test(r.url()) && asked.push(r.url()));
    await page.goto('work/the-price-of-purpose/');
    expect(asked).toEqual([]);
    await page.getByRole('button', { name: /^Watch the trailer/ }).first().click();
    const film = page.locator('[data-viewer] video');
    await expect(film).toHaveAttribute('src', /the-price-of-purpose-1080p\.mp4$/);
    await expect(film.locator('track[kind="captions"]')).toHaveAttribute('src', /the-price-of-purpose-en\.vtt$/);
    await expect(page.locator('[data-viewer] [data-v-ext]')).toHaveAttribute('href', /youtube\.com/);
    await expect(page.locator('iframe')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('video[src*="1080p"]')).toHaveCount(0);
    expect(outside.get(page)).toEqual([]);
    const file = await page.request.get('video/the-price-of-purpose-1080p.mp4', { headers: { range: 'bytes=0-99' } });
    expect(file.status()).toBe(206);
    expect((await page.request.get('video/the-price-of-purpose-en.vtt')).status()).toBe(200);
  });

  test('the trailer takes the whole window and has a full screen button', async ({ page }) => {
    await page.goto('work/the-price-of-purpose/');
    await page.getByRole('button', { name: /^Watch the trailer/ }).first().click();
    const box = await page.locator('[data-viewer] video').boundingBox();
    const size = page.viewportSize()!;
    expect(Math.round(box!.width)).toBe(size.width);
    expect(Math.round(box!.height)).toBe(size.height);
    await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    // Stills keep the framed view, without the button
    await page.locator('.gal__btn').first().click();
    await expect(page.locator('[data-v-full]')).toBeHidden();
    await expect(page.locator('.vd--film')).toHaveCount(0);
  });

  test('a trailer file that fails leaves a link to YouTube', async ({ page }) => {
    await page.route('**/the-price-of-purpose-1080p.mp4', (r) => r.abort());
    await page.goto('work/the-price-of-purpose/');
    await page.getByRole('button', { name: /^Watch the trailer/ }).first().click();
    await expect(page.locator('[data-v-error-link]')).toBeVisible();
    await expect(page.locator('[data-v-error-link]')).toHaveAttribute('href', /youtube\.com/);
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
    await expect(page.locator('[data-v-count]')).toHaveText('01 / 05');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-v-count]')).toHaveText('02 / 05');
    await expect(page.locator('[data-viewer] [data-v-stage] img')).toHaveJSProperty('complete', true);
  });
});

test.describe('behind the name', () => {
  const at = (page: import('@playwright/test').Page, part: number) =>
    page.locator('#the-name').evaluate((e, p) => {
      const top = e.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + ((e as HTMLElement).offsetHeight - innerHeight) * p, behavior: 'instant' });
    }, part);
  const close = (page: import('@playwright/test').Page) =>
    page.locator('#the-name').evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--s')));
  const quote = (page: import('@playwright/test').Page) =>
    page.locator('.nm__q').evaluate((e) => Number(getComputedStyle(e).opacity));

  test('scrolling draws back from the bands to the stone, and every word ends up readable', async ({ page }) => {
    await page.goto('studio/');
    await at(page, 0);
    await expect.poll(() => close(page)).toBeGreaterThan(2.5);
    await at(page, 1);
    await expect.poll(() => close(page)).toBe(1);
    await expect.poll(() => quote(page)).toBe(1);
    await expect(page.locator('.nm__line')).toHaveCSS('opacity', '1');
  });

  test('reduced motion keeps a still picture at normal height', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('studio/');
    await expect(page.locator('#the-name')).not.toHaveClass(/is-scene/);
    expect(await page.locator('#the-name').evaluate((e) => (e as HTMLElement).offsetHeight / innerHeight)).toBeLessThan(1.3);
    expect(await quote(page)).toBe(1);
    await expect(page.locator('.nm__line')).toBeVisible();
  });
});

test('the old web design address leads home', async ({ page }) => {
  await page.goto('web-design/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page).not.toHaveURL(/web-design/);
});

test('every project starts its facts the same way', async ({ page }) => {
  for (const slug of ['the-price-of-purpose', 'visions-of-victory', 'orbital-periapsis', 'brightwater', 'patterns', 'tethergeist']) {
    await page.goto(`work/${slug}/`);
    const labels = await page.locator('.pj-facts dt').allTextContents();
    expect(labels.slice(0, 2)).toEqual(['Year', 'Type']);
    expect(labels[2]).toMatch(/role$/);
  }
});

test.describe('the walk to the doors', () => {
  const films = (page: import('@playwright/test').Page) => {
    const asked: string[] = [];
    page.on('request', (r) => /\/walk\/.+\.mp4$/.test(r.url()) && asked.push(r.url()));
    return asked;
  };
  const words = (page: import('@playwright/test').Page) =>
    page.locator('.pop__copy').evaluate((e) => Number(getComputedStyle(e).opacity));
  const to = (page: import('@playwright/test').Page, part: number) =>
    page.locator('#purpose').evaluate((e, p) => {
      const top = e.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + ((e as HTMLElement).offsetHeight - innerHeight) * p, behavior: 'instant' });
    }, part);

  test('downloads only when it comes near, and the words step aside and return', async ({ page }) => {
    const asked = films(page);
    await page.goto('');
    await page.waitForTimeout(400);
    expect(asked).toEqual([]);
    await to(page, 0);
    await expect.poll(() => asked.length).toBe(1);
    await expect.poll(() => words(page)).toBe(1);
    await to(page, 0.5);
    await expect.poll(() => words(page)).toBe(0);
    await to(page, 1);
    await expect.poll(() => words(page)).toBe(1);
    await expect(page.locator('.pop').getByRole('button', { name: /^Watch the trailer/ })).toBeVisible();
  });

  test('scrolling moves the camera forward and back', async ({ page }) => {
    await page.goto('');
    await to(page, 0);
    const ready = await page.waitForSelector('.pop[data-ready]', { timeout: 8000 }).catch(() => null);
    test.skip(!ready, 'this browser build has no H.264 decoder');
    const at = () => page.locator('[data-walk-video]').evaluate((v: HTMLVideoElement) => v.currentTime / v.duration);
    await to(page, 1);
    await expect.poll(at).toBeGreaterThan(0.85);
    await to(page, 0.3);
    await expect.poll(at).toBeLessThan(0.5);
  });

  test('a missing file leaves the still picture, and nothing is hidden', async ({ page }) => {
    await page.route('**/walk/*.mp4', (r) => r.abort());
    await page.goto('');
    await to(page, 1);
    await expect.poll(() => words(page)).toBe(1);
    await expect(page.locator('.pop img:visible').first()).toBeVisible();
  });

  test('reduced motion keeps a still picture at normal height', async ({ page }) => {
    const asked = films(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    await to(page, 0);
    const height = await page.locator('#purpose').evaluate((e) => (e as HTMLElement).offsetHeight / innerHeight);
    expect(height).toBeLessThan(1.5);
    await expect(page.locator('.pop__still')).toBeVisible();
    expect(await words(page)).toBe(1);
    expect(asked).toEqual([]);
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
