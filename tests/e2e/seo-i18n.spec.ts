import { test, expect } from '@playwright/test';
import { axeViolations } from './helpers.ts';

// Phase 2: EN parity, head metadata, 404 and the public quote form (synthetic data only).

test('EN landing: lang, title, hreflang/canonical, no Portuguese UI, axe clean', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle(/Authorial photography/);
  const head = await page.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => `${l.getAttribute('hreflang')} ${new URL(l.getAttribute('href')!).pathname}`),
    robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
  }));
  expect(new URL(head.canonical!).pathname).toBe('/en');
  expect(head.alternates.sort()).toEqual(['en /en', 'pt-BR /', 'x-default /']);
  expect(head.robots).toBe('index, follow');
  const text = await page.locator('body').innerText();
  for (const pt of ['Trabalhos selecionados', 'Solicitar orçamento', 'Minhas fotos', 'Em curadoria', 'Principal']) expect(text).not.toContain(pt);
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Archive frames' })).toHaveAttribute('aria-roledescription', 'carousel');
  expect(await axeViolations(page)).toEqual([]);
});

test('language switch keeps the page; project and 404 are localized', async ({ page }) => {
  await page.goto('/projetos/laboratorio-optico');
  await expect(page.getByRole('heading', { level: 1, name: 'Laboratório óptico' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Abordagem' })).toBeVisible();
  await page.getByRole('link', { name: 'Read in English' }).click();
  await expect(page).toHaveURL(/\/en\/projetos\/laboratorio-optico$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Optical lab' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Approach' })).toBeVisible();
  await expect(page.getByText('Vector poster of the procedural lens', { exact: false })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.goto('/en/nao-existe');
  await expect(page.getByRole('heading', { level: 1, name: 'Out of frame.' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await page.getByRole('link', { name: 'Back to the start' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('quote form reaches the server contract and confirms (was a 422 before)', async ({ page }) => {
  await page.goto('/#orcamento');
  const form = page.getByRole('form', { name: 'Solicitar orçamento' });
  await form.getByLabel('Nome').fill('Pessoa Teste');
  await form.getByLabel('E-mail ou WhatsApp').fill('quote-e2e@example.test');
  await form.getByLabel('Tipo de trabalho').selectOption({ label: 'Eventos' });
  await form.getByLabel('Data (se houver)').fill('2027-03-20');
  await form.getByLabel('Cidade').fill('Araxá');
  await form.getByLabel('Conte um pouco do projeto').fill('Pedido sintético do teste E2E.');
  await form.getByRole('checkbox').check();
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/quotes') && r.request().method() === 'POST'),
    form.getByRole('button', { name: 'Enviar pedido' }).click(),
  ]);
  expect(res.status()).toBe(201);
  expect(res.request().postDataJSON()).toMatchObject({ kind: 'evento', wantedOn: '2027-03-20', consent: true, message: 'Pedido sintético do teste E2E.' });
  await expect(form.getByRole('status')).toHaveText(/Pedido recebido/);
});
