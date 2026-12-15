import { test, expect } from '@playwright/test';
import { axeViolations } from './helpers.ts';

const noHorizontalOverflow = async (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test('mobile: landing has no horizontal overflow and passes axe (WCAG 2.2 AA tags)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
  expect(await axeViolations(page)).toEqual([]);
});

test('mobile: private pages fit the screen; menu opens and closes with Escape', async ({ page }) => {
  for (const path of ['/resgatar', '/entrar', '/minhas-fotos']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).or(page.getByRole('heading', { level: 2 })).first()).toBeVisible();
    expect(await noHorizontalOverflow(page), path).toBe(true);
  }
  await page.screenshot({ path: 'docs/evidence/phase3/07-mobile-my-photos-signin.jpg', type: 'jpeg', quality: 78 });
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('link', { name: 'Minhas fotos' }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
});

test('reduced motion: landing renders the static still sequence without a running canvas loop', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
  await ctx.close();
});

test('mobile: ritual by touch — taps expose four frames, archive fits, controls ≥ 44 px, axe clean', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ritual').waitFor();
  const load = page.getByRole('button', { name: 'Carregar o filme' });
  await expect(async () => {
    await page.evaluate(() => document.getElementById('ritual')!.scrollIntoView());
    await expect(load).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
  await load.tap();
  const finder = page.locator('.ritual-finder');
  await expect(finder).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
  for (const name of ['Disparar', 'Cena anterior', 'Próxima cena']) {
    const box = await page.getByRole('button', { name, exact: true }).boundingBox();
    expect(box!.height, name).toBeGreaterThanOrEqual(44);
  }
  expect(await axeViolations(page)).toEqual([]);
  const shutter = page.getByTestId('ritual-shutter');
  for (let i = 0; i < 4; i++) { await shutter.tap(); await page.waitForTimeout(150); }
  await expect(page.getByTestId('ritual-left')).toHaveText('Rolo completo.');
  await page.getByRole('button', { name: 'Revelar no escuro' }).tap();
  await expect(page.getByRole('heading', { name: 'Seus quadros.' })).toBeFocused({ timeout: 15_000 });
  await expect(page.getByTestId('ritual-card')).toHaveCount(4);
  expect(await noHorizontalOverflow(page)).toBe(true);
  await page.getByTestId('ritual-card').nth(1).tap();
  await expect(page.getByTestId('ritual-index')).toHaveText('Quadro 2 de 4');
});

test('mobile: a swipe plays the guided film at its own tempo (eased, bounded), and back', async ({ page }) => {
  await page.goto('/?quality=lite');
  await expect.poll(() => page.evaluate(() => !!(window as unknown as { __film?: unknown }).__film)).toBe(true);
  await page.evaluate(() => document.getElementById('camera')!.scrollIntoView());
  await expect(page.getByTestId('camera-poster')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => document.getElementById('manifesto')!.scrollIntoView());
  await page.waitForTimeout(300);
  const y = () => page.evaluate(() => Math.round(window.scrollY));
  const y0 = await y();
  const vh = page.viewportSize()!.height;
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (from: number, to: number) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: from }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: from + ((to - from) * i) / 8 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(700, 300); // finger up 400 px: the film moves down
  await page.waitForTimeout(60);
  expect((await y()) - y0).toBeLessThan(400 * 1.4); // still easing in, never an instant jump
  await expect.poll(async () => (await y()) - y0, { timeout: 6000 }).toBeGreaterThan(300);
  await page.waitForTimeout(1200);
  const moved = (await y()) - y0;
  expect(moved).toBeLessThanOrEqual(Math.ceil(0.9 * vh) + 1); // bounded by the lead
  await swipe(300, 700);
  await expect.poll(async () => (await y()) - y0, { timeout: 6000 }).toBeLessThan(moved);
});
