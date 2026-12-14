import { Hono } from 'hono';
import { ApiError, originGuard, securityHeaders, type Deps, type Env } from './http.ts';
import { loadSession } from './auth/session.ts';
import { authRoutes } from './auth/routes.ts';
import { galleryRoutes } from './gallery/routes.ts';
import { commerceRoutes } from './commerce/routes.ts';
import { deliveryRoutes } from './delivery.ts';
import { webhookRoutes } from './payments/webhooks.ts';
import { adminRoutes } from './admin/routes.ts';
import { quoteRoutes } from './quotes.ts';
import { devRoutes } from './dev/routes.ts';
import type { DevPaymentProvider } from './payments/dev.ts';

export function createApp(d: Deps) {
  const app = new Hono<Env>();
  app.use('*', async (c, next) => {
    c.set('deps', d);
    c.set('app' as never, app as never);
    await next();
  });
  app.use('*', securityHeaders);
  app.use('*', originGuard);
  app.use('*', loadSession);

  const api = new Hono<Env>();
  api.get('/health', (c) => c.json({ ok: true, env: d.config.APP_ENV, payments: d.payments?.name ?? 'disabled' }));
  api.route('/', authRoutes);
  api.route('/', galleryRoutes);
  api.route('/', commerceRoutes);
  api.route('/', deliveryRoutes);
  api.route('/', webhookRoutes);
  api.route('/', quoteRoutes);
  api.route('/admin', adminRoutes);
  app.route('/api', api);

  if (!d.config.isProd) {
    const dev = d.payments?.name === 'dev' ? (d.payments as DevPaymentProvider) : null;
    app.route('/dev', devRoutes(dev));
  }

  app.notFound((c) => c.json({ error: 'not_found' }, 404));
  app.onError((err, c) => {
    if (err instanceof ApiError) return c.json({ error: err.code, message: err.message }, err.status);
    // Never leak internals (SQL, paths, tokens) to the client or the log line.
    console.error(`[api] ${c.req.method} ${c.req.path.replace(/\/api\/files\/.*/, "/api/files/…")} failed: ${(err as Error).name}: ${(err as Error).message.slice(0, 200)}`);
    return c.json({ error: 'internal', message: 'Erro interno. Tente novamente.' }, 500);
  });
  return app;
}
