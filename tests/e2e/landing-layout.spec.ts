import { test, expect, type Page } from '@playwright/test';

// Layout regressions for the landing (desktop project only; synthetic, no backend data).
// 1) ch.02: the exploded lens + its callouts never cover the copy column and never clip at the frame edge.
// 2) ch.04: the active archive frame starts at the top of the stage (no empty band) and labels stay inside.

async function scrollFilm(page: Page, p: number) {
  await page.evaluate((p) => {
    const s = document.getElementById('filme')!;
    const top = s.getBoundingClientRect().top + scrollY;
    window.scrollTo(0, top + p * (s.offsetHeight - innerHeight));
  }, p);
}

for (const vp of [{ width: 1024, height: 768 }, { width: 1280, height: 720 }, { width: 1440, height: 900 }]) {
  test(`ch.02 callouts clear the copy and the frame at ${vp.width}×${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/');
    await expect(page.locator('#filme canvas').first()).toBeVisible();
    await scrollFilm(page, 0.46);
    await expect.poll(() => page.locator('#filme svg[aria-hidden="true"]').first().evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 10_000 }).toBeGreaterThan(0.95);
    await page.waitForTimeout(600); // let the damped scroll settle
    const m = await page.evaluate(() => {
      const copy = [...document.querySelectorAll('#filme .gutter h2, #filme .gutter p')]
        .filter((e) => (e.closest('[style*="opacity"]') as HTMLElement | null)?.style.opacity === '1')
        .map((e) => e.getBoundingClientRect().right);
      const labels = [...document.querySelectorAll('#filme svg g')].map((g) => g.getBoundingClientRect());
      return { copyRight: Math.max(...copy), labels: labels.map((b) => [b.left, b.right, b.top, b.bottom]), vw: innerWidth };
    });
    expect(m.copyRight).toBeGreaterThan(0);
    for (const [l, r] of m.labels) {
      expect(l).toBeGreaterThan(m.copyRight);
      expect(r).toBeLessThanOrEqual(m.vw);
    }
    // labels never overlap each other (text boxes only)
    const text = await page.evaluate(() => [...document.querySelectorAll('#filme svg text')].map((t) => { const b = t.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; }));
    for (let i = 0; i < text.length; i++) for (let j = i + 1; j < text.length; j++) {
      const [a, b] = [text[i]!, text[j]!];
      const overlap = a[0]! < b[1]! && a[1]! > b[0]! && a[2]! < b[3]! && a[3]! > b[2]!;
      expect(overlap, `labels ${i} and ${j} overlap`).toBe(false);
    }
  });
}

test('ch.04 archive: active frame sits at the top of the stage and the stage fits the arc', async ({ page }) => {
  await page.goto('/');
  await page.locator('#arquivo').scrollIntoViewIfNeeded();
  const stage = page.locator('#arquivo [role="region"]');
  await expect(stage).toBeVisible();
  await page.waitForTimeout(400);
  const m = await stage.evaluate((st) => {
    const s = st.getBoundingClientRect();
    const first = st.querySelector('article')!.getBoundingClientRect();
    return { gapTop: first.top - s.top, firstBottom: first.bottom - s.top, stageH: s.height };
  });
  expect(m.gapTop).toBeLessThan(48);
  expect(m.firstBottom).toBeLessThanOrEqual(m.stageH);
  expect(m.stageH - m.firstBottom).toBeLessThan(260);
  await stage.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#arquivo article').nth(1)).toHaveAttribute('aria-current', 'true');
});
