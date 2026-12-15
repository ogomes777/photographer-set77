import { expect, test } from '@playwright/test';

// Own synthesised sound (src/shared/sound): off by default, no AudioContext before the visitor's click,
// no audio file ever downloaded.
test('sound: off by default; the switch starts synthesised audio on click and stops it again', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __acs: AudioContext[] };
    w.__acs = [];
    const Orig = window.AudioContext;
    window.AudioContext = class extends Orig { constructor(o?: AudioContextOptions) { super(o); w.__acs.push(this); } } as typeof AudioContext;
  });
  const audioRequests: string[] = [];
  page.on('request', (r) => { if (r.resourceType() === 'media' || /\.(mp3|ogg|wav|m4a|aac|opus|flac)(\?|$)/i.test(r.url())) audioRequests.push(r.url()); });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Som' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => document.getElementById('manifesto')!.scrollIntoView());
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __acs: AudioContext[] }).__acs.length)).toBe(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __acs: AudioContext[] }).__acs.map((c) => c.state).join())).toBe('running');

  // keyboard turns it off; the context is suspended shortly after the fade
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __acs: AudioContext[] }).__acs[0]!.state), { timeout: 3000 }).toBe('suspended');
  expect(await page.evaluate(() => (window as unknown as { __acs: AudioContext[] }).__acs.length)).toBe(1);
  expect(audioRequests).toEqual([]);
});
