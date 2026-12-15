import { expect, test, type Page } from '@playwright/test';

// Guided film (src/features/film): from the top to the end of the wall, wheel/touch/keys play the page at its
// own tempo. These tests start at the camera chapter (?quality=lite: poster, no second WebGL context) so the
// SwiftShader lens frames do not dominate the timing (R-KIN-2).

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const docTop = (page: Page, id: string) => page.evaluate((id) => Math.round(document.getElementById(id)!.getBoundingClientRect().top + window.scrollY), id);

async function startAt(page: Page, id: string, offset: number) {
  await page.goto('/?quality=lite');
  await expect.poll(() => page.evaluate(() => !!(window as unknown as { __film?: unknown }).__film)).toBe(true);
  // let the lazy chapters settle their height first (lite camera = poster), as they do when the film reaches them
  await page.evaluate(() => document.getElementById('camera')!.scrollIntoView());
  await expect(page.getByTestId('camera-poster')).toBeVisible({ timeout: 15_000 });
  // an external scroll (like a scrollbar drag) is adopted by the director, never fought
  await expect(async () => {
    await page.evaluate(([id, offset]) => { const el = document.getElementById(id as string)!; window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + (offset as number)); }, [id, offset] as const);
    expect(Math.abs((await scrollY(page)) - ((await docTop(page, id)) + offset))).toBeLessThan(3);
  }).toPass({ timeout: 10_000 });
  await page.mouse.move(700, 450);
  return scrollY(page);
}

test('film: a huge wheel flick queues less than one screen — no chapter is skipped — and then stops', async ({ page }) => {
  const vh = page.viewportSize()!.height;
  const y0 = await startAt(page, 'camera', 0);
  await page.mouse.wheel(0, 20_000);
  await page.waitForTimeout(150);
  expect((await scrollY(page)) - y0).toBeLessThan(0.5 * vh); // not a jump
  await expect.poll(async () => (await scrollY(page)) - y0, { timeout: 6000 }).toBeGreaterThan(0.8 * vh);
  await page.waitForTimeout(800);
  const settled = (await scrollY(page)) - y0;
  expect(settled).toBeLessThanOrEqual(Math.ceil(0.9 * vh) + 1); // the lead, not 20 000 px
  await page.waitForTimeout(600);
  expect((await scrollY(page)) - y0).toBe(settled); // input stopped, the film stopped
});

test('film: reverses with the same input back, and keys play it too', async ({ page }) => {
  const y0 = await startAt(page, 'camera', 200);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(60); }
  await expect.poll(() => scrollY(page), { timeout: 6000 }).toBe(y0 + 400);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(60); }
  await expect.poll(() => scrollY(page), { timeout: 6000 }).toBe(y0);
  await page.locator('body').focus();
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(100);
  const early = (await scrollY(page)) - y0;
  const vh = page.viewportSize()!.height;
  expect(early).toBeLessThan(0.9 * vh); // eased, not a native page jump
  await expect.poll(async () => (await scrollY(page)) - y0, { timeout: 6000 }).toBe(Math.round(0.9 * vh));
});

test('film: the ritual holds until the roll is developed and says why; going back stays free', async ({ page }) => {
  const vh = page.viewportSize()!.height;
  const y0 = await startAt(page, 'ritual', -vh);
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 250); await page.waitForTimeout(40); }
  await expect(page.getByTestId('film-hint')).toHaveText(/fotografe os quatro quadros/);
  await page.waitForTimeout(1500);
  const held = await scrollY(page);
  const stage = await page.evaluate(() => { const s = document.querySelector('#ritual .ritual-stage') as HTMLElement; return Math.round(s.getBoundingClientRect().top + window.scrollY + s.offsetHeight); });
  expect(held).toBeGreaterThan(y0);
  expect(held).toBeLessThanOrEqual(stage - vh + 25); // the stage is fully on screen, the film goes no further
  for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, -200); await page.waitForTimeout(60); }
  await expect.poll(() => scrollY(page), { timeout: 6000 }).toBe(held - 600);
});

test('film: links travel through the chapters (no cut), land on the target and focus it; native after the film', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await startAt(page, 'manifesto', 0);
  const from = await scrollY(page);
  const to = await docTop(page, 'parede');
  await page.getByRole('navigation', { name: 'Capítulos' }).getByRole('link', { name: /A parede/ }).click();
  await page.waitForTimeout(120);
  const mid = await scrollY(page);
  expect(mid).toBeGreaterThan(from);
  expect(mid).toBeLessThan(to - 300); // still playing through the camera and the ritual
  await expect.poll(() => scrollY(page), { timeout: 10_000 }).toBe(to);
  await expect(page).toHaveURL(/#parede$/);
  await expect(page.locator('#parede')).toBeFocused();

  // after the film the commercial chapters scroll natively: the wheel moves the page at once
  await startAt(page, 'historia', 0);
  const a = await scrollY(page);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => scrollY(page), { timeout: 2000 }).toBe(a + 400);
});

test('film: reduced motion keeps native scrolling', async ({ browser }, info) => {
  const ctx = await browser.newContext({ baseURL: info.project.use.baseURL, reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.mouse.move(600, 400);
  // retried: the shell's first scrollTo(0, 0) may land after an early wheel
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.mouse.wheel(0, 3000);
    await expect.poll(() => scrollY(page), { timeout: 1500 }).toBe(3000);
  }).toPass({ timeout: 10_000 });
  expect(await page.evaluate(() => document.documentElement.classList.contains('film-guided'))).toBe(false);
  await ctx.close();
});
