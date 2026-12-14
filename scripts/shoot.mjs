// Evidence screenshots along the optical timeline. Usage: node scripts/shoot.mjs <baseUrl> <outDir> [tag]
import { chromium } from 'playwright';
const [base = 'http://127.0.0.1:4173', out = 'docs/evidence/phase1', tag = ''] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
];
const stops = [0, 0.06, 0.2, 0.36, 0.52, 0.68, 0.8, 0.9, 1];
const errors = [];
for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${vp.name}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${vp.name}: ${e.message}`));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const { top, height } = await page.evaluate(() => { const s = document.getElementById('filme'); const r = s.getBoundingClientRect(); return { top: r.top + scrollY, height: s.offsetHeight }; });
  for (const p of stops) {
    const y = top + p * (height - vp.height);
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${vp.name}-film-${String(Math.round(p * 100)).padStart(3, '0')}${tag}.jpg`, type: 'jpeg', quality: 78 });
  }
  for (const id of ['arquivo', 'fotografo', 'registro', 'orcamento']) {
    await page.evaluate((id) => document.getElementById(id).scrollIntoView(), id);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${vp.name}-${id}${tag}.jpg`, type: 'jpeg', quality: 78 });
  }
  await ctx.close();
}
await browser.close();
console.log(errors.length ? 'CONSOLE ERRORS:\n' + errors.join('\n') : 'no console errors');
