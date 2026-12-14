// Direct database checks: even if server code had a bug, the database itself refuses.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { call, idem, login, makeStaff, seedEvent, setup, type Harness } from './harness.ts';

let h: Harness;
let aliceId: string, bobId: string;
let ev: Awaited<ReturnType<typeof seedEvent>>;
let raw: pg.Client;

async function as<T>(role: string, uid: string | null, fn: (c: pg.Client) => Promise<T>, extra: Record<string, string> = {}): Promise<T> {
  await raw.query('BEGIN');
  try {
    await raw.query(`SET LOCAL ROLE ${role}`);
    await raw.query("SELECT set_config('ps.user_id', $1, true)", [uid ?? '']);
    for (const [k, v] of Object.entries(extra)) await raw.query('SELECT set_config($1, $2, true)', [k, v]);
    return await fn(raw);
  } finally {
    await raw.query('ROLLBACK');
  }
}
// Each expected failure runs inside a savepoint so the surrounding transaction stays usable.
let sp = 0;
const denied = async (q: (c: pg.Client) => Promise<unknown>) => {
  const name = `sp${++sp}`;
  await raw.query(`SAVEPOINT ${name}`);
  await expect(q(raw)).rejects.toThrow(/permission denied|row-level security|violates|invalid order transition/);
  await raw.query(`ROLLBACK TO SAVEPOINT ${name}`);
};

beforeAll(async () => {
  h = await setup();
  const staff = await makeStaff(h, 'op@example.test');
  const alice = await login(h, 'alice@example.test');
  await login(h, 'bob@example.test');
  ev = await seedEvent(h, staff, { slug: 'rls', photos: 2, link: 1 });
  await call(h, 'POST', '/api/redeem', { cookie: alice, json: { code: ev.code } });
  const o = await call(h, 'POST', '/api/orders', { cookie: alice, json: { photoIds: [ev.photoIds[0]], idempotencyKey: idem() } });
  await call(h, 'POST', `/dev/checkout/${o.data.orderId}/approve`, { cookie: alice });
  const ids = await h.superDb.query(`SELECT id, email FROM ps.users`);
  aliceId = ids.rows.find((r) => r.email === 'alice@example.test').id;
  bobId = ids.rows.find((r) => r.email === 'bob@example.test').id;
  raw = new pg.Client({ connectionString: h.serverUrl });
  await raw.connect();
});
afterAll(async () => { await raw?.end(); await h?.close(); });

describe('row level security (deny by default)', () => {
  it('the login role has no privileges without SET ROLE', async () => {
    await expect(raw.query('SELECT 1 FROM ps.photos')).rejects.toThrow(/permission denied/);
    await expect(raw.query('SELECT 1 FROM ps.users')).rejects.toThrow(/permission denied/);
  });

  it('no role bypasses RLS and RLS is forced on every table', async () => {
    const r = await h.superDb.query(`SELECT rolname FROM pg_roles WHERE rolname LIKE 'ps\\_%' AND (rolbypassrls OR rolsuper)`);
    expect(r.rows).toEqual([]);
    const t = await h.superDb.query(`SELECT relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'ps' AND c.relkind = 'r' AND NOT (c.relrowsecurity AND c.relforcerowsecurity)`);
    expect(t.rows).toEqual([]);
  });

  it('customer B sees no photos, originals, grants, orders or entitlements of A', async () => {
    await as('ps_client', bobId, async (c) => {
      for (const sql of ['SELECT id FROM ps.grants', 'SELECT id FROM ps.orders', 'SELECT id FROM ps.entitlements', 'SELECT * FROM ps.order_items',
        'SELECT id FROM ps.photos', 'SELECT photo_id, delivery_key FROM ps.photo_originals', 'SELECT id FROM ps.capture_sessions', 'SELECT id FROM ps.users WHERE id <> ps.uid()']) {
        expect((await c.query(sql)).rowCount, sql).toBe(0);
      }
    });
  });

  it('A sees the delivery key only for the paid photo, and never the master key', async () => {
    await as('ps_client', aliceId, async (c) => {
      const r = await c.query('SELECT photo_id FROM ps.photo_originals');
      expect(r.rows.map((x) => x.photo_id)).toEqual([ev.photoIds[0]]);
      await denied((c) => c.query('SELECT original_key FROM ps.photo_originals'));
    });
  });

  it('anonymous context reads nothing private', async () => {
    await as('ps_client', null, async (c) => {
      expect((await c.query('SELECT id FROM ps.photos')).rowCount).toBe(0);
      expect((await c.query('SELECT id FROM ps.grants')).rowCount).toBe(0);
      expect((await c.query('SELECT id FROM ps.capture_sessions')).rowCount).toBe(0);
    });
  });

  it('a customer cannot mark an order paid, create entitlements, or self-grant photos', async () => {
    await as('ps_client', aliceId, async () => {
      await denied((c) => c.query(`UPDATE ps.orders SET state = 'paid'`));
      await denied((c) => c.query(`INSERT INTO ps.entitlements (user_id, photo_id, order_id) SELECT ps.uid(), $1, id FROM ps.orders LIMIT 1`, [ev.photoIds[1]]));
      await denied((c) => c.query(`INSERT INTO ps.grants (user_id, photo_id, session_id) VALUES (ps.uid(), $1, $2)`, [ev.photoIds[1], ev.sessionId]));
      await denied((c) => c.query(`UPDATE ps.photos SET state = 'published'`));
      await denied((c) => c.query(`INSERT INTO ps.staff_roles (user_id, role) VALUES (ps.uid(), 'admin')`));
    });
  });

  it('order items must carry exactly the active price of a granted, published photo', async () => {
    await as('ps_client', aliceId, async (c) => {
      const o = await c.query(`INSERT INTO ps.orders (user_id, total_cents, idempotency_key, provider) VALUES (ps.uid(), 1, $1, 'dev') RETURNING id`, [idem()]);
      await denied((c) => c.query('INSERT INTO ps.order_items (order_id, photo_id, price_snapshot_cents) VALUES ($1, $2, 1)', [o.rows[0].id, ev.photoIds[0]]));
    });
    await as('ps_client', bobId, async (c) => {
      const o = await c.query(`INSERT INTO ps.orders (user_id, total_cents, idempotency_key, provider) VALUES (ps.uid(), 2500, $1, 'dev') RETURNING id`, [idem()]);
      await denied((c) => c.query('INSERT INTO ps.order_items (order_id, photo_id, price_snapshot_cents) VALUES ($1, $2, 2500)', [o.rows[0].id, ev.photoIds[0]]));
      await denied((c) => c.query(`INSERT INTO ps.orders (user_id, total_cents, idempotency_key, provider) VALUES ($1, 100, $2, 'dev')`, [aliceId, idem()]));
    });
  });

  it('a session row is invisible without the token hash, and the redeem update needs it too', async () => {
    await as('ps_client', bobId, async (c) => {
      const r = await c.query(`UPDATE ps.capture_sessions SET state = 'redeemed', redeemed_by = ps.uid(), redeemed_at = now()`);
      expect(r.rowCount).toBe(0);
    });
  });

  it('ps_staff policies still require a staff_roles row', async () => {
    await as('ps_staff', bobId, async (c) => {
      expect((await c.query('SELECT id FROM ps.photos')).rowCount).toBe(0);
      await denied((c) => c.query(`INSERT INTO ps.events (slug, name) VALUES ('x', 'x')`));
    });
  });

  it('ps_auth cannot touch gallery or commerce tables', async () => {
    await as('ps_auth', null, async () => {
      await denied((c) => c.query('SELECT id FROM ps.photos'));
      await denied((c) => c.query('SELECT id FROM ps.orders'));
    });
  });

  it('ps_system cannot read photos, originals or users', async () => {
    await as('ps_system', null, async () => {
      await denied((c) => c.query('SELECT id FROM ps.photos'));
      await denied((c) => c.query('SELECT delivery_key FROM ps.photo_originals'));
      await denied((c) => c.query('SELECT email FROM ps.users'));
    });
  });

  it('order state machine rejects illegal transitions even for the system role', async () => {
    await as('ps_system', null, async () => {
      await denied((c2) => c2.query(`UPDATE ps.orders SET state = 'pending' WHERE state = 'paid'`));
    });
  });

  it('there are no biometric tables or columns', async () => {
    const r = await h.superDb.query(`SELECT table_name, column_name FROM information_schema.columns
      WHERE table_schema = 'ps' AND (column_name ~* '(face|embedding|biometr|selfie|landmark)' OR table_name ~* '(face|embedding|biometr|selfie)')`);
    expect(r.rows).toEqual([]);
  });
});
