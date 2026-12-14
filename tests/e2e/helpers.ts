import { expect, type Page } from '@playwright/test';

/** Reads the latest OTP for `email` from the dev-only mailbox (no real email exists). */
export async function otpFor(page: Page, email: string): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const r = await page.request.get('/dev/mailbox');
    const { messages } = (await r.json()) as { messages: { to: string; text: string }[] };
    const m = messages.find((x) => x.to === email);
    const code = m && /(\d{6})/.exec(m.text)?.[1];
    if (code) return code;
    await page.waitForTimeout(150);
  }
  throw new Error('no OTP in dev mailbox');
}

export async function signIn(page: Page, email: string) {
  await page.getByLabel(/^E-mail$/).fill(email);
  await page.getByRole('button', { name: 'Enviar código' }).click();
  await expect(page.getByLabel('Código de 6 dígitos')).toBeVisible();
  await page.getByLabel('Código de 6 dígitos').fill(await otpFor(page, email));
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
}

export const uniqueEmail = (p: string) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}@example.test`;

/** axe-core with WCAG 2.2 AA tags. (@axe-core/playwright types its own Page; same runtime object.) */
export async function axeViolations(page: Page): Promise<string[]> {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const builder = new AxeBuilder({ page } as unknown as ConstructorParameters<typeof AxeBuilder>[0]);
  const r = await builder.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  return r.violations.map((v) => `${v.id}: ${v.nodes.length}`);
}
