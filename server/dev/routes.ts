import { Hono } from 'hono';
import { html } from 'hono/html';
import { isUuid } from '../db/pool.ts';
import { deps, requireUser, type Env } from '../http.ts';
import type { DevPaymentProvider } from '../payments/dev.ts';

/** DEVELOPMENT-ONLY routes. Never mounted when APP_ENV=production (see app.ts). */
export function devRoutes(provider: DevPaymentProvider | null) {
  const r = new Hono<Env>();

  r.get('/mailbox', (c) => c.json({ notice: 'dev mailbox — nada é enviado de verdade', messages: deps(c).mailer.outbox().slice(-10).reverse() }));

  if (!provider) return r;

  const loadOrder = async (c: Parameters<typeof deps>[0], id: string) => {
    const u = requireUser(c);
    return deps(c).db.tx('ps_client', u.id, async (q) =>
      (await q.query<{ id: string; total_cents: number; state: string }>('SELECT id, total_cents, state FROM ps.orders WHERE id = $1', [id])).rows[0]);
  };

  r.get('/checkout/:id', async (c) => {
    const id = c.req.param('id');
    const order = isUuid(id) ? await loadOrder(c, id) : undefined;
    if (!order) return c.text('pedido não encontrado', 404);
    const brl = (order.total_cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const btn = (outcome: string, label: string) =>
      html`<form method="post" action="/dev/checkout/${order.id}/${outcome}"><button>${label}</button></form>`;
    return c.html(html`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Simulador de pagamento (dev)</title>
<style>body{font:16px system-ui;background:#0b0b0d;color:#efede8;max-width:34rem;margin:8vh auto;padding:0 1.5rem}
.warn{border:1px solid #b61f2c;padding:1rem;margin:1rem 0;color:#e0414f}button{font:inherit;padding:.8rem 1.2rem;margin:.3rem 0;width:100%;cursor:pointer;background:#efede8;border:0}
form:nth-of-type(n+2) button{background:#26262b;color:#efede8}</style></head><body>
<p class="warn">SIMULADOR DE DESENVOLVIMENTO — nenhuma cobrança real, nenhum dado de cartão. Este fluxo imita
checkout → notificação assinada → consulta do pagamento pelo servidor.</p>
<h1>Pedido ${order.id.slice(0, 8)}</h1><p>Total calculado pelo servidor: <strong>${brl}</strong> · estado: ${order.state}</p>
${btn('approve', 'Aprovar pagamento (Pix/cartão simulado)')}
${btn('reject', 'Recusar pagamento')}
${btn('approve-wrong-amount', 'Aprovar com valor divergente (teste de segurança)')}
${btn('refund', 'Estornar último pagamento aprovado')}
<p><a href="/pedido/${order.id}" style="color:#a6a4a0">Voltar ao pedido</a></p></body></html>`);
  });

  const lastApproved = new Map<string, string>();
  r.post('/checkout/:id/:outcome', async (c) => {
    const id = c.req.param('id');
    const outcome = c.req.param('outcome');
    const order = isUuid(id) ? await loadOrder(c, id) : undefined;
    if (!order) return c.text('pedido não encontrado', 404);
    let note;
    if (outcome === 'refund') {
      const pid = lastApproved.get(order.id);
      note = pid ? provider.update(pid, 'refunded') : null;
    } else {
      const status = outcome === 'reject' ? 'rejected' : 'approved';
      const amount = outcome === 'approve-wrong-amount' ? order.total_cents - 1 : order.total_cents;
      const sim = provider.simulate(order.id, status, amount);
      if (outcome === 'approve') lastApproved.set(order.id, sim.paymentId);
      note = sim;
    }
    if (note) {
      // Delivered through the real webhook endpoint, exactly like a provider notification.
      const app = c.get('app' as never) as { request: (p: string, i: RequestInit) => Promise<Response> } | undefined;
      if (app) await app.request('/api/webhooks/dev', { method: 'POST', headers: note.headers, body: note.body });
    }
    return c.redirect(`/pedido/${order.id}`, 303);
  });

  return r;
}
