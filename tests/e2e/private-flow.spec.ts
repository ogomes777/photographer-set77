import { test, expect } from '@playwright/test';
import { axeViolations, signIn, uniqueEmail } from './helpers.ts';

test.describe.configure({ mode: 'serial' });

test('QR link → sign in → redeem → select → dev checkout → paid → protected download', async ({ page }) => {
  const code = process.env.E2E_CODE!;
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));

  await page.goto(`/resgatar#c=${code.replace(/-/g, '')}`);
  // The code is removed from the address bar immediately.
  await expect.poll(() => page.url()).not.toContain('#c=');
  await signIn(page, uniqueEmail('cliente'));
  await expect(page.getByLabel('Código do cartão')).toHaveValue(code.replace(/-/g, ''));
  await page.getByRole('button', { name: 'Vincular fotos' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'vinculada' })).toContainText('4 foto(s) vinculada(s)');
  await page.getByRole('link', { name: 'Ver minhas fotos' }).click();

  await expect(page).toHaveURL(/\/minhas-fotos$/);
  const imgs = page.locator('main img, section img').filter({ has: page.locator(':scope') });
  await expect(page.getByRole('img', { name: /Prévia 1/ })).toBeVisible();
  expect(await imgs.count()).toBeGreaterThanOrEqual(4);
  await page.getByRole('checkbox', { name: /Prévia 1/ }).check();
  await page.getByRole('checkbox', { name: /Prévia 2/ }).check();
  await expect(page.getByRole('region', { name: 'Total' })).toContainText('R$ 2,00');
  await page.screenshot({ path: 'docs/evidence/phase3/02-my-photos-selection.jpg', type: 'jpeg', quality: 78 });

  // Download is not offered before payment.
  await expect(page.getByRole('button', { name: 'Baixar arquivo' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ir para o pagamento' }).click();

  await expect(page.getByText('SIMULADOR DE DESENVOLVIMENTO')).toBeVisible();
  await expect(page.getByText('R$ 2,00')).toBeVisible();
  await page.screenshot({ path: 'docs/evidence/phase3/03-dev-checkout.jpg', type: 'jpeg', quality: 78 });
  await page.getByRole('button', { name: /Aprovar pagamento/ }).click();

  await expect(page).toHaveURL(/\/pedido\//);
  await expect(page.getByRole('heading', { name: 'Pagamento confirmado' })).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: 'docs/evidence/phase3/04-order-paid.jpg', type: 'jpeg', quality: 78 });
  await page.getByRole('link', { name: 'Ir para minhas fotos' }).click();

  await expect(page.getByRole('button', { name: 'Baixar arquivo' })).toHaveCount(2);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Baixar arquivo' }).first().click()]);
  expect(download.suggestedFilename()).toMatch(/^photographer-set-[0-9a-f]{8}\.jpg$/);
  await page.screenshot({ path: 'docs/evidence/phase3/05-my-photos-owned.jpg', type: 'jpeg', quality: 78 });

  // The redemption code never travelled to the server in a URL.
  const raw = code.replace(/-/g, '');
  expect(requests.filter((u) => u.includes(raw))).toEqual([]);

  expect(await axeViolations(page)).toEqual([]);
});

test('a second account cannot reuse the code nor see the photos', async ({ page }) => {
  await page.goto('/resgatar');
  await signIn(page, uniqueEmail('intruso'));
  await page.getByLabel('Código do cartão').fill(process.env.E2E_CODE!);
  await page.getByRole('button', { name: 'Vincular fotos' }).click();
  await expect(page.getByText(/Código inválido, expirado ou já utilizado/)).toBeVisible();
  await page.goto('/minhas-fotos');
  await expect(page.getByText(/Nenhuma foto vinculada ainda/)).toBeVisible();
});

test('passkey: register on this device, sign out, sign back in without a code (virtual authenticator)', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
  });
  await page.goto('/entrar');
  await signIn(page, uniqueEmail('passkey'));
  await expect(page).toHaveURL(/\/minhas-fotos$/);
  await page.getByRole('button', { name: 'Criar passkey neste dispositivo' }).click();
  await expect(page.getByText('Passkey criada')).toBeVisible();
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('button', { name: 'Entrar com passkey' })).toBeVisible();
  await page.getByRole('button', { name: 'Entrar com passkey' }).click();
  await expect(page.getByText(/Conectado como passkey-/)).toBeVisible();
});

test('viewfinder is optional, local only, and stops the camera when closed', async ({ page }) => {
  const posts: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET') posts.push(`${r.method()} ${r.url()} ${r.postData()?.length ?? 0}`); });
  await page.goto('/resgatar');
  await page.getByRole('button', { name: /Abrir visor/ }).click();
  await expect(page.getByText(/Nenhuma identidade foi verificada|No identity was verified/)).toBeVisible();
  await page.screenshot({ path: 'docs/evidence/phase3/01-redeem-viewfinder.jpg', type: 'jpeg', quality: 78 });
  const live = await page.evaluate(() => {
    const v = document.querySelector('[data-testid="viewfinder"] video') as HTMLVideoElement;
    return (v.srcObject as MediaStream | null)?.getVideoTracks().map((tr) => tr.readyState) ?? [];
  });
  expect(live).toEqual(['live']);
  await page.getByRole('button', { name: /Fechar visor/ }).click();
  const after = await page.evaluate(() => (document.querySelector('[data-testid="viewfinder"] video') as HTMLVideoElement).srcObject);
  expect(after).toBeNull();
  expect(posts).toEqual([]); // no frame, no upload, nothing sent
});

test('admin: staff-only console; create event and issue a one-time QR', async ({ page }) => {
  await page.goto('/admin');
  await signIn(page, uniqueEmail('naoequipe'));
  await expect(page.getByText('Área restrita à equipe')).toBeVisible();
  await page.getByRole('button', { name: 'Sair' }).click();
  await signIn(page, process.env.E2E_STAFF!);
  await page.getByText('Novo evento').click();
  const slug = `e2e-${Date.now().toString(36)}`;
  await page.getByLabel('Nome', { exact: true }).fill('Evento E2E sintético');
  await page.getByLabel('Endereço (slug)').fill(slug);
  await page.getByRole('button', { name: 'Criar evento' }).click();
  await expect(page.getByRole('heading', { name: 'Evento E2E sintético' })).toBeVisible();
  await page.getByRole('button', { name: 'Emitir código' }).click();
  await expect(page.getByRole('dialog', { name: 'Código emitido' })).toBeVisible();
  await expect(page.getByAltText('QR code do resgate')).toBeVisible();
  // Evidence never contains a usable code: QR and text are masked.
  await page.screenshot({ path: 'docs/evidence/phase3/06-admin-qr.jpg', type: 'jpeg', quality: 78,
    mask: [page.getByAltText('QR code do resgate'), page.locator('p.font-mono')] });
});
