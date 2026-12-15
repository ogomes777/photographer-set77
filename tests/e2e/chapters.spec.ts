import { expect, test, type Page } from '@playwright/test';
import { axeViolations } from './helpers.ts';

/** Scroll so `id` sits at progress f of its own scroll range (sticky chapters). Retries past SiteShell's initial scrollTo(0,0). */
async function at(page: Page, id: string, f: number) {
  await expect(async () => {
    await page.evaluate(([id, f]) => {
      const el = document.getElementById(id as string)!;
      const top = el.getBoundingClientRect().top + scrollY;
      window.scrollTo(0, top + Math.max(0, el.offsetHeight - innerHeight) * (f as number));
    }, [id, f] as const);
    const inside = await page.evaluate((id) => { const r = document.getElementById(id)!.getBoundingClientRect(); return r.top <= 1 && r.bottom >= innerHeight - 1; }, id);
    expect(inside).toBe(true);
  }).toPass({ timeout: 10_000 });
}

test('C1 intro: plays only when asked under automation, counts real progress to 100, then leaves the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('intro-eyepiece')).toHaveCount(0);

  await page.goto('/?intro=1');
  const intro = page.getByTestId('intro-eyepiece');
  await expect(intro).toBeVisible();
  expect(await intro.getAttribute('aria-hidden')).toBe('true');
  expect(await intro.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe('none');
  await expect(intro.locator('.tabular-nums')).toHaveText('100', { timeout: 8000 });
  await expect(intro).toHaveCount(0, { timeout: 8000 });
  // once per session: a reload inside the same session does not replay it
  await page.goto('/');
  await expect(page.getByTestId('intro-eyepiece')).toHaveCount(0);
});

test('chapter rail: real links, active chapter follows scroll, keyboard reaches it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const rail = page.getByRole('navigation', { name: 'Capítulos' });
  await expect(rail.getByRole('link')).toHaveCount(11);
  await expect(rail.getByRole('link', { name: '07 A parede' })).toBeAttached();
  await at(page, 'manifesto', 0.5);
  await expect(rail.getByRole('link', { name: /Manifesto/ })).toHaveAttribute('aria-current', 'true');
  await rail.getByRole('link', { name: /A parede/ }).focus();
  await page.keyboard.press('Enter');
  await expect(rail.getByRole('link', { name: /A parede/ })).toHaveAttribute('aria-current', 'true');
});

test('C2 manifesto: words scrub forward and back to the same text; full text is available to assistive tech', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Luz real\. Pessoas reais\. Tempo real\. O resto é edição honesta\./ })).toBeAttached();
  const word = page.locator('.statement-word');
  await at(page, 'manifesto', 0.98);
  // generous: under SwiftShader the first heavy lens frames can stall rAF for seconds (R-KIN-2)
  await expect(word).toHaveText('O resto é edição honesta.', { timeout: 15_000 });
  await at(page, 'manifesto', 0.36);
  await expect.poll(() => word.textContent(), { timeout: 5000 }).toBe('Pessoas reais.');
  const forward = await word.textContent();
  await at(page, 'manifesto', 0.9);
  await at(page, 'manifesto', 0.36);
  await expect.poll(() => word.textContent()).toBe(forward);
});

test('C7 wall: software renderer gets the still grid (lite tier)', async ({ page }) => {
  await page.goto('/');
  await at(page, 'ritual', 0);
  await page.locator('#parede').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('wall-static').locator('li')).toHaveCount(4, { timeout: 15_000 });
  await expect(page.locator('#parede .gap-label')).toBeVisible();
});

// Forced 3D on a CPU rasteriser: own browser (see the camera test below and R-KIN-1/2).
test('C7 wall: ?quality=high runs the panorama through four scenes and back', async ({ playwright }, info) => {
  const use = info.project.use;
  const browser = await playwright.chromium.launch(use.launchOptions);
  const page = await (await browser.newContext({ baseURL: use.baseURL, viewport: { width: 1000, height: 640 } })).newPage();
  try {
    await page.goto('/?quality=high');
    await at(page, 'parede', 0);
    await expect(page.getByTestId('wall-canvas')).toBeVisible({ timeout: 15_000 });
    const scene = page.getByTestId('wall-scene');
    await expect(scene).toHaveText(/^Cena 1 de 4/, { timeout: 15_000 });
    await at(page, 'parede', 0.8);
    await expect(scene).toHaveText(/^Cena 4 de 4/, { timeout: 15_000 });
    await at(page, 'parede', 0.3);
    await expect(scene).toHaveText(/^Cena 1 de 4/, { timeout: 15_000 });
  } finally {
    await browser.close();
  }
});

test('05 camera: lite tier shows the poster with its CC0 credit', async ({ page }) => {
  await page.goto('/');
  await page.locator('#camera').scrollIntoViewIfNeeded();
  const poster = page.getByTestId('camera-poster');
  await expect(poster).toBeVisible({ timeout: 15_000 });
  await poster.scrollIntoViewIfNeeded();
  await expect.poll(() => poster.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('#camera .gap-label')).toContainText('CC0');
});

// Forced 3D on a CPU rasteriser: runs in its own small browser window. Several WebGL contexts accumulated in one
// SwiftShader browser stop frames (R-KIN-1/2, docs/audit/kinoria/performance.md); each frame takes seconds here.
test('05 camera: ?quality=high loads the 3D model, names the parts and dives into the lens', async ({ playwright }, info) => {
  const use = info.project.use;
  const browser = await playwright.chromium.launch(use.launchOptions);
  const page = await (await browser.newContext({ baseURL: use.baseURL, viewport: { width: 800, height: 520 } })).newPage();
  try {
    await page.goto('/?quality=high');
    await at(page, 'camera', 0.02);
    await expect(page.getByTestId('camera-canvas')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.camera-loading')).toHaveCount(0, { timeout: 30_000 });
    await at(page, 'camera', 0.6);
    await expect.poll(() => page.locator('.camera-rows li').last().evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 30_000 }).toBeGreaterThan(0.9);
    await at(page, 'camera', 1);
    await expect.poll(() => page.locator('#camera .bg-ink.z-20').evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 30_000 }).toBe(1);
  } finally {
    await browser.close();
  }
});

test('C8 credits: wordmark fits the width, canisters settle, no horizontal overflow, axe clean', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.locator('#creditos').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: 'Feito à mão, quadro a quadro.' })).toBeVisible();
  await expect(page.locator('.credits dd').first()).toHaveText('Pedro Masson');
  const fit = await page.locator('.closing-wordmark').evaluate((e) => { const s = e.firstElementChild!.getBoundingClientRect(); return s.right <= e.getBoundingClientRect().right + 1 && s.width > e.clientWidth * 0.8; });
  expect(fit).toBe(true);
  // the stage canvas has pixels once the canisters have fallen in
  await expect.poll(() => page.getByTestId('closing-stage').locator('canvas').evaluate((c: HTMLCanvasElement) => {
    const g = c.getContext('2d')!; const d = g.getImageData(0, c.height - Math.round(c.height * 0.3), c.width, Math.round(c.height * 0.3)).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) n++; return n;
  }), { timeout: 10_000 }).toBeGreaterThan(1000);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await axeViolations(page)).toEqual([]);
});

test('reduced motion: manifesto, wall and credits render as still content', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('#manifesto li')).toHaveCount(4);
  await page.locator('#parede').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('wall-static').locator('li')).toHaveCount(4, { timeout: 15_000 });
  await expect(page.getByTestId('intro-eyepiece')).toHaveCount(0);
  await ctx.close();
});
