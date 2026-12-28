import { test, expect } from './base';
import type { Page } from '@playwright/test';

/** Stands in for Formspree. Nothing in these tests can reach the real form. */
async function formspree(page: Page, answer: 'ok' | 'refuse' | 'error' | 'offline') {
  const sent: string[] = [];
  await page.route('https://formspree.io/**', async (route) => {
    sent.push(route.request().postDataBuffer()?.toString('utf8') ?? '');
    if (answer === 'offline') return route.abort('internetdisconnected');
    const [status, body] = { ok: [200, { ok: true }], refuse: [422, { errors: [{ message: 'no' }] }], error: [500, {}] }[answer] as [number, object];
    await route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
  });
  return sent;
}
async function fill(page: Page) {
  await page.locator('#f-name').fill('Test Person');
  await page.locator('#f-email').fill('person@example.com');
  await page.locator('#f-type').selectOption('film-scoring');
  await page.locator('#f-details').fill('A short film of about twelve minutes that needs a score.');
}
const send = (page: Page) => page.getByRole('button', { name: 'Send Inquiry' }).click();

test('asks for four things and keeps the rest folded away', async ({ page }) => {
  await page.goto('contact/');
  await expect(page.locator('[data-inquiry] :is(input, select, textarea)[required]')).toHaveCount(4);
  await expect(page.locator('#f-budget')).toBeHidden();
  await page.getByText('Add length, links, budget or dates').click();
  await expect(page.locator('#f-budget')).toBeVisible();
  await expect(page.locator('[data-inquiry]')).toHaveAttribute('action', 'https://formspree.io/f/mjyrwaeb');
});

test('an empty send is stopped, explained and focused', async ({ page }) => {
  const sent = await formspree(page, 'ok');
  await page.goto('contact/');
  await send(page);
  await expect(page.locator('[data-error]')).toHaveText('4 fields need attention before you continue.');
  await expect(page.locator('#f-name')).toBeFocused();
  await expect(page.locator('#e-email')).toBeVisible();
  await page.locator('#f-email').fill('not-an-address');
  await send(page);
  await expect(page.locator('#f-email')).toHaveAttribute('aria-invalid', 'true');
  expect(sent).toEqual([]);
});

test('a good send confirms only after the service accepts, with every answer', async ({ page }) => {
  const sent = await formspree(page, 'ok');
  await page.goto('contact/');
  await fill(page);
  await page.getByText('Add length, links, budget or dates').click();
  await page.locator('#f-length').fill('12 minutes');
  await expect(page.locator('[data-sent]')).toBeHidden();
  await send(page);
  await expect(page.locator('[data-sent]')).toBeVisible();
  await expect(page.locator('[data-sent]')).toBeFocused();
  expect(sent).toHaveLength(1);
  for (const part of ['Project Inquiry | Film scoring | Test Person', 'person@example.com', 'twelve minutes', '12 minutes']) expect(sent[0]).toContain(part);
});

for (const answer of ['refuse', 'error', 'offline'] as const) {
  test(`when the service fails (${answer}) nothing is claimed and nothing is lost`, async ({ page }) => {
    const sent = await formspree(page, answer);
    await page.goto('contact/');
    await fill(page);
    await send(page);
    await expect(page.locator('[data-status-title]')).toHaveText('Something went wrong.');
    await expect(page.locator('[data-sent]')).toBeHidden();
    await expect(page.locator('#f-details')).toHaveValue(/twelve minutes/);
    await expect(page.locator('[data-status]').getByRole('link')).toHaveAttribute('href', 'mailto:malachite@onemalachite.com');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect.poll(() => sent.length).toBe(2);
  });
}

test('pressing send twice sends once', async ({ page }) => {
  let n = 0;
  await page.route('https://formspree.io/**', async (route) => {
    n++;
    await new Promise((r) => setTimeout(r, 500));
    await route.fulfill({ json: { ok: true }, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('contact/');
  await fill(page);
  await page.locator('[data-submit]').evaluate((b: HTMLButtonElement) => { b.click(); b.click(); });
  await expect(page.locator('[data-submit]')).toBeDisabled();
  await expect(page.locator('[data-sent]')).toBeVisible();
  expect(n).toBe(1);
});

test('the spam trap drops the message', async ({ page }) => {
  const sent = await formspree(page, 'ok');
  await page.goto('contact/');
  await fill(page);
  await page.locator('#f-company').evaluate((i: HTMLInputElement) => (i.value = 'https://spam.example'));
  await send(page);
  await page.waitForTimeout(300);
  expect(sent).toEqual([]);
  await expect(page.locator('[data-sent]')).toBeHidden();
});

test('links preselect the project type, old and new', async ({ page }) => {
  for (const [link, value] of [['film-scoring', 'film-scoring'], ['Game music', 'game-music'], ['made-up', '']]) {
    await page.goto(`contact/?type=${encodeURIComponent(link)}`);
    await expect(page.locator('#f-type')).toHaveValue(value);
  }
});
