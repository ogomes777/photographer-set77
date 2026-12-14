import { Hono } from 'hono';
import { z } from 'zod';
import { body, deps, rateLimit, type Env } from './http.ts';

export const quoteRoutes = new Hono<Env>();

quoteRoutes.post('/quotes', async (c) => {
  const input = await body(c, z.object({
    name: z.string().trim().min(1).max(120),
    contact: z.string().trim().min(3).max(160),
    kind: z.enum(['retrato', 'evento', 'marca', 'editorial', 'outro']),
    wantedOn: z.string().date().optional().or(z.literal('')),
    city: z.string().trim().max(80).optional(),
    message: z.string().trim().max(1200).optional(),
    consent: z.literal(true),
    website: z.string().max(200).optional(), // honeypot
  }));
  const { db, clientIp } = deps(c);
  await rateLimit(c, 'quote-ip', clientIp(c), 5, 3600);
  if (input.website) return c.json({ ok: true }, 202); // bots: accept silently, store nothing
  await db.tx('ps_client', null, (q) => q.query(
    `INSERT INTO ps.quotes (name, contact, kind, wanted_on, city, message, consent_at) VALUES ($1, $2, $3, $4, $5, $6, now())`,
    [input.name, input.contact, input.kind, input.wantedOn || null, input.city || null, input.message || null]));
  return c.json({ ok: true }, 201);
});
