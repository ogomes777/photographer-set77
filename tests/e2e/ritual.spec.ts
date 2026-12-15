import { expect, test, type Page } from '@playwright/test';

// Chapter 05 · ritual (docs/audit/kinoria/animation-blueprints.md, acceptance 1–8). Synthetic, local, no network.
async function openRitual(page: Page) {
  await page.goto('/');
  await page.locator('#ritual').waitFor();
  const load = page.getByRole('button', { name: 'Carregar o filme' });
  // layout above (lazy media, fonts) can still shift after the first scroll: scroll until the lazy stage mounts
  await expect(async () => {
    await page.evaluate(() => document.getElementById('ritual')!.scrollIntoView());
    await expect(load).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
  return load;
}

/** What the visitor sees in the finder (CSS optics included), as a data URL. */
async function finderPixels(page: Page) {
  const png = await page.locator('.ritual-finder').screenshot();
  return `data:image/png;base64,${png.toString('base64')}`;
}

test.describe('ritual', () => {
  test('reduced motion: the whole ritual works without animation and the archive is a flat grid', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const load = await openRitual(page);
    await load.click();
    const finder = page.getByRole('group', { name: /^Visor\./ });
    for (let i = 0; i < 4; i++) await finder.press('Enter');
    await page.getByRole('button', { name: 'Revelar no escuro' }).click();
    // no darkroom wait: development completes immediately
    await expect(page.getByRole('heading', { name: 'Seus quadros.' })).toBeFocused({ timeout: 3_000 });
    await expect(page.locator('.ritual-arc')).toHaveClass(/is-flat/);
    await expect(page.getByText('Cópias prontas.')).toBeAttached();
  });

  test('no skip link inside the film (user request); lab label present; EN copy is localized', async ({ page }) => {
    await page.goto('/');
    const ritual = page.locator('#ritual');
    await expect(ritual.getByRole('link', { name: 'Pular o ritual' })).toHaveCount(0);
    await expect(ritual.getByText(/Cenas de laboratório geradas por código/)).toBeVisible();
    await page.goto('/en');
    await expect(page.locator('#ritual').getByRole('heading', { level: 2 })).toHaveText('Four frames. None come back.');
  });

  // Runs in its own browser: under the test runner with SwiftShader (no GPU), a landing opened right after this
  // flow in the same browser stalled before first paint (not reproducible in a standalone script; see docs/LOGBOOK.md).
  test('roll → four shots by keyboard → shutter locks → develop → archive → detail keeps index → real CTAs, with no network or camera', async ({ playwright }, info) => {
    const use = info.project.use;
    const browser = await playwright.chromium.launch(use.launchOptions);
    const context = await browser.newContext({ baseURL: use.baseURL, viewport: use.viewport ?? null, userAgent: use.userAgent, deviceScaleFactor: use.deviceScaleFactor });
    const page = await context.newPage();
    try {
    const requests: string[] = [];
    let gum = false;
    await page.exposeFunction('__gum', () => { gum = true; });
    await page.addInitScript(() => {
      const md = navigator.mediaDevices;
      if (md) md.getUserMedia = (() => { (window as unknown as { __gum: () => void }).__gum(); return Promise.reject(new Error('blocked in test')); }) as typeof md.getUserMedia;
    });
    const load = await openRitual(page);
    page.on('request', (r) => { if (/^https?:/.test(r.url()) && !/\/(src|node_modules|@vite|@id|@fs)\//.test(r.url())) requests.push(`${r.method()} ${r.url()}`); });

    await load.click();
    const finder = page.getByRole('group', { name: /^Visor\./ });
    await expect(finder).toBeFocused();

    // in-focus indicator follows the scene's subject distance
    await page.getByRole('slider', { name: /Foco/ }).fill('0.38');
    await expect(page.locator('.ritual-finder')).toHaveClass(/is-focus/);

    // capture equals the framed crop (same draw path): compare finder and print at 24×24
    await page.waitForTimeout(600);
    const before = await finderPixels(page);
    await finder.press('Space');
    await expect(page.getByTestId('ritual-left')).toHaveText('3 quadros restantes');
    await finder.press('Enter');
    await finder.press(']');
    await finder.press('ArrowLeft');
    await finder.press('Space');
    await page.getByTestId('ritual-shutter').click();
    await expect(page.getByTestId('ritual-left')).toHaveText('Rolo completo.');
    await expect(page.getByTestId('ritual-shutter')).toHaveAttribute('aria-disabled', 'true');
    const develop = page.getByRole('button', { name: 'Revelar no escuro' });
    await expect(develop).toBeFocused();
    // exhausted roll: keys no longer expose
    await finder.press('Space');
    await expect(page.locator('.ritual-dots i.is-used')).toHaveCount(4);
    await develop.click();
    await expect(page.getByText(/Revelando/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Seus quadros.' })).toBeFocused({ timeout: 15_000 });

    const cards = page.getByTestId('ritual-card');
    await expect(cards).toHaveCount(4);
    // developed: the guided film is released past the ritual
    const atArchive = await page.evaluate(() => Math.round(window.scrollY));
    await page.mouse.move(640, 400);
    for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 250); await page.waitForTimeout(80); }
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 8000 }).toBeGreaterThan(atArchive + 600);
    // first print matches what the finder showed before the first exposure
    const diff = await page.evaluate(async (seen) => {
      const sample = async (src: string) => {
        const img = new Image(); img.src = src; await img.decode();
        const c = document.createElement('canvas'); c.width = 24; c.height = 24;
        const g = c.getContext('2d')!; g.drawImage(img, 0, 0, 24, 24);
        return g.getImageData(0, 0, 24, 24).data;
      };
      const a = await sample(seen);
      const b = await sample(document.querySelector<HTMLImageElement>('[data-testid="ritual-card"] img')!.src);
      let s = 0, n = 0;
      for (let i = 0; i < b.length; i += 4) {
        // annulus inside the circle: skips the focus bracket at the centre and the ring at the rim
        const p = i / 4, x = p % 24, y = Math.floor(p / 24), r2 = (x - 11.5) ** 2 + (y - 11.5) ** 2;
        if (r2 < 3.5 ** 2 || r2 > 9 ** 2) continue;
        for (let k = 0; k < 3; k++) { s += Math.abs(a[i + k]! - b[i + k]!); n++; }
      }
      return s / n;
    }, before);
    expect(diff).toBeLessThan(12);

    // archive navigation: arrows, click to select, click again to enlarge, close keeps the index and focus
    await cards.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('ritual-index')).toHaveText('Quadro 2 de 4');
    await cards.nth(2).click();
    await expect(page.getByTestId('ritual-index')).toHaveText('Quadro 3 de 4');
    await cards.nth(2).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.press('ArrowRight');
    await expect(dialog.getByText('4 / 4')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('ritual-index')).toHaveText('Quadro 4 de 4');
    await expect(cards.nth(3)).toBeFocused();

    // closing CTAs are real destinations; the private gallery stays a separate, server-authorised flow
    const ritual = page.locator('#ritual');
    await expect(ritual.getByRole('link', { name: 'Ver trabalhos' })).toHaveAttribute('href', '#arquivo');
    await expect(ritual.getByRole('link', { name: 'Solicitar orçamento' })).toHaveAttribute('href', '#orcamento');
    await expect(ritual.getByRole('link', { name: 'Resgatar minhas fotos' })).toHaveAttribute('href', '/resgatar');

    // new roll resets to the roll card with focus
    await ritual.getByRole('button', { name: 'Novo rolo' }).click();
    await expect(page.getByRole('button', { name: 'Carregar o filme' })).toBeFocused();

    expect(gum).toBe(false);
    expect(requests).toEqual([]);
    } finally {
      await browser.close();
    }
  });
});
