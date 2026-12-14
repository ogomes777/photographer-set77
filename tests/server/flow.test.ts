import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { join } from 'node:path';
import { call, idem, login, makeStaff, seedEvent, setup, syntheticJpeg, upload, type Harness } from './harness.ts';

let h: Harness;
let staff: string, alice: string, bob: string;
let ev: Awaited<ReturnType<typeof seedEvent>>;

beforeAll(async () => {
  h = await setup();
  staff = await makeStaff(h, 'operador@example.test');
  alice = await login(h, 'alice@example.test');
  bob = await login(h, 'bob@example.test');
  ev = await seedEvent(h, staff, { slug: 'corrida-teste', photos: 3, link: 2, cents: 2500 });
});
afterAll(async () => { await h?.close(); });

async function pay(cookie: string, photoIds: (string | undefined)[], outcome = 'approve') {
  const o = await call(h, 'POST', '/api/orders', { cookie, json: { photoIds, idempotencyKey: idem() } });
  expect(o.status).toBe(201);
  const r = await call(h, 'POST', `/dev/checkout/${o.data.orderId}/${outcome}`, { cookie });
  expect(r.status).toBe(303);
  return o.data.orderId as string;
}

describe('end-to-end private flow (dev payment simulator)', () => {
  it('admin upload validates real format, dedupes by hash and rejects non-images', async () => {
    const same = await syntheticJpeg(999);
    const r = await upload(h, staff, ev.eventId, [
      { name: 'a.jpg', data: same }, { name: 'a-copy.jpg', data: same },
      { name: 'fake.jpg', data: Buffer.from('<?php echo 1; ?>') },
    ]);
    expect(r.status).toBe(201);
    expect(r.data.results.map((x: { status: string }) => x.status)).toEqual(['created', 'duplicate', 'rejected']);
  });

  it('public event list exposes metadata only', async () => {
    const r = await call(h, 'GET', '/api/events', { origin: null });
    expect(r.status).toBe(200);
    expect(r.data.events[0]).toEqual({ slug: 'corrida-teste', name: 'Evento corrida-teste', startsOn: null, endsOn: null, city: null });
  });

  it('anonymous and non-staff callers cannot reach private or admin data', async () => {
    expect((await call(h, 'GET', '/api/my/photos')).status).toBe(401);
    expect((await call(h, 'GET', `/api/previews/${ev.photoIds[0]}`)).status).toBe(401);
    expect((await call(h, 'GET', '/api/admin/events', { cookie: alice })).status).toBe(403);
    expect((await call(h, 'POST', '/api/redeem', { json: { code: ev.code } })).status).toBe(401);
  });

  it('before redemption the customer sees nothing', async () => {
    const r = await call(h, 'GET', '/api/my/photos', { cookie: alice });
    expect(r.data.photos).toEqual([]);
  });

  it('redeems a code once; the same account is idempotent, another account gets a generic error', async () => {
    const r = await call(h, 'POST', '/api/redeem', { cookie: alice, json: { code: ev.code.toLowerCase() } });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ ok: true, linked: 2, already: false, event: 'Evento corrida-teste' });
    const again = await call(h, 'POST', '/api/redeem', { cookie: alice, json: { code: ev.code } });
    expect(again.data).toMatchObject({ ok: true, already: true });
    const stolen = await call(h, 'POST', '/api/redeem', { cookie: bob, json: { code: ev.code } });
    const bogus = await call(h, 'POST', '/api/redeem', { cookie: bob, json: { code: 'AAAAA-AAAAA-AAAAA-AAAAA-AAAAA-A' } });
    expect(stolen.status).toBe(400);
    expect(bogus.status).toBe(400);
    expect(stolen.data.message).toBe(bogus.data.message); // no existence oracle
  });

  it('customer A sees only linked + published photos; B sees none of them', async () => {
    const a = await call(h, 'GET', '/api/my/photos', { cookie: alice });
    expect(a.data.photos.map((p: { id: string }) => p.id).sort()).toEqual(ev.photoIds.slice(0, 2).sort());
    expect(a.data.photos[0]).not.toHaveProperty('preview_key');
    expect(JSON.stringify(a.data)).not.toMatch(/originals\/|delivery\/|token_hash/);
    const b = await call(h, 'GET', '/api/my/photos', { cookie: bob });
    expect(b.data.photos).toEqual([]);
    expect((await call(h, 'GET', `/api/previews/${ev.photoIds[0]}`, { cookie: bob })).status).toBe(404);
    expect((await call(h, 'GET', `/api/previews/${ev.photoIds[2]}`, { cookie: alice })).status).toBe(404); // not linked
  });

  it('previews are watermarked derivatives without EXIF/GPS and never cached publicly', async () => {
    const r = await call(h, 'GET', `/api/previews/${ev.photoIds[0]}`, { cookie: alice });
    expect(r.status).toBe(200);
    expect(r.res.headers.get('cache-control')).toBe('private, no-store');
    const buf = Buffer.from(await r.res.arrayBuffer());
    const meta = await sharp(buf).metadata();
    expect(meta.exif).toBeUndefined();
    expect(Math.max(meta.width!, meta.height!)).toBeLessThanOrEqual(1600);
  });

  it('quote and order prices come from the server; tampered fields are ignored; foreign photos rejected', async () => {
    const q = await call(h, 'POST', '/api/cart/quote', { cookie: alice, json: { photoIds: [ev.photoIds[0], ev.photoIds[0]], totalCents: 1, priceCents: 1 } });
    expect(q.data).toEqual({ photoIds: [ev.photoIds[0]], totalCents: 2500, currency: 'BRL' });
    const foreign = await call(h, 'POST', '/api/cart/quote', { cookie: bob, json: { photoIds: [ev.photoIds[0]] } });
    expect(foreign.status).toBe(400);
    const notLinked = await call(h, 'POST', '/api/orders', { cookie: alice, json: { photoIds: [ev.photoIds[2]], idempotencyKey: idem() } });
    expect(notLinked.status).toBe(400);
  });

  it('download is refused before payment; fake redirect does not unlock', async () => {
    const o = await call(h, 'POST', '/api/orders', { cookie: alice, json: { photoIds: [ev.photoIds[0]], idempotencyKey: idem() } });
    expect(o.status).toBe(201);
    expect(o.data.checkoutUrl).toBe(`/dev/checkout/${o.data.orderId}`);
    // Customer "returns" from checkout without a confirmed payment:
    expect((await call(h, 'GET', `/api/orders/${o.data.orderId}`, { cookie: alice })).data.order.state).toBe('pending');
    expect((await call(h, 'POST', '/api/downloads', { cookie: alice, json: { photoId: ev.photoIds[0] } })).status).toBe(403);
  });

  it('order creation is idempotent per key', async () => {
    const key = idem();
    const a = await call(h, 'POST', '/api/orders', { cookie: alice, json: { photoIds: [ev.photoIds[1]], idempotencyKey: key } });
    const b = await call(h, 'POST', '/api/orders', { cookie: alice, json: { photoIds: [ev.photoIds[1]], idempotencyKey: key } });
    expect(a.status).toBe(201);
    expect(b.status).toBe(200);
    expect(b.data.orderId).toBe(a.data.orderId);
  });

  it('a spoofed webhook is rejected; an amount mismatch does not pay', async () => {
    const body = JSON.stringify({ type: 'payment', data: { id: 'devpay_000000000000000000000000' } });
    const spoof = await call(h, 'POST', '/api/webhooks/dev', { origin: null, headers: { 'content-type': 'application/json', 'x-dev-signature': '0'.repeat(64) }, body });
    expect(spoof.status).toBe(401);
    const orderId = await pay(alice, [ev.photoIds[0]], 'approve-wrong-amount');
    expect((await call(h, 'GET', `/api/orders/${orderId}`, { cookie: alice })).data.order.state).toBe('pending');
    const r = await h.superDb.query(`SELECT result FROM ps.webhook_receipts ORDER BY received_at DESC LIMIT 1`);
    expect(r.rows[0].result).toBe('mismatch');
  });

  it('webhook for an unknown order or another provider changes nothing', async () => {
    const sim = h.payments.simulate('00000000-0000-4000-8000-000000000000', 'approved', 2500);
    const r = await call(h, 'POST', '/api/webhooks/dev', { origin: null, headers: sim.headers, body: sim.body });
    expect(r.data.result).toBe('unknown_order');
    expect((await call(h, 'POST', '/api/webhooks/mercadopago', { origin: null, body: '{}' })).status).toBe(404);
  });

  let paidOrder = '';
  it('confirmed payment creates entitlements; replay is a no-op', async () => {
    paidOrder = await pay(alice, [ev.photoIds[0]]);
    const o = await call(h, 'GET', `/api/orders/${paidOrder}`, { cookie: alice });
    expect(o.data.order.state).toBe('paid');
    const ent = await h.superDb.query('SELECT count(*)::int AS n FROM ps.entitlements WHERE order_id = $1', [paidOrder]);
    expect(ent.rows[0].n).toBe(1);
    // Replay the exact same notification.
    const payRow = await h.superDb.query(`SELECT provider_payment_id FROM ps.payments WHERE order_id = $1 AND status = 'approved'`, [paidOrder]);
    const note = h.payments.update(payRow.rows[0].provider_payment_id, 'approved')!;
    const replay = await call(h, 'POST', '/api/webhooks/dev', { origin: null, headers: note.headers, body: note.body });
    expect(replay.data.result).toBe('duplicate');
    const ent2 = await h.superDb.query('SELECT count(*)::int AS n FROM ps.entitlements');
    expect(ent2.rows[0].n).toBe(1);
  });

  it('other users cannot read the order; paid photos are no longer quotable', async () => {
    expect((await call(h, 'GET', `/api/orders/${paidOrder}`, { cookie: bob })).status).toBe(404);
    expect((await call(h, 'POST', '/api/cart/quote', { cookie: alice, json: { photoIds: [ev.photoIds[0]] } })).status).toBe(400);
  });

  let fileUrl = '';
  it('download: short-lived link bound to the account, EXIF/GPS stripped, no-store', async () => {
    const d = await call(h, 'POST', '/api/downloads', { cookie: alice, json: { photoId: ev.photoIds[0] } });
    expect(d.status).toBe(200);
    expect(d.data.expiresIn).toBe(120);
    fileUrl = d.data.url;
    const f = await call(h, 'GET', fileUrl, { cookie: alice });
    expect(f.status).toBe(200);
    expect(f.res.headers.get('content-disposition')).toMatch(/^attachment;/);
    expect(f.res.headers.get('cache-control')).toBe('private, no-store');
    const buf = Buffer.from(await f.res.arrayBuffer());
    const meta = await sharp(buf).metadata();
    expect(meta.width).toBe(1200);
    expect(meta.exif).toBeUndefined();
    // B cannot use A's link, nor request a link of their own; anonymous cannot either.
    expect((await call(h, 'GET', fileUrl, { cookie: bob })).status).toBe(403);
    expect((await call(h, 'GET', fileUrl)).status).toBe(403);
    expect((await call(h, 'POST', '/api/downloads', { cookie: bob, json: { photoId: ev.photoIds[0] } })).status).toBe(403);
    // A tampered token fails.
    expect((await call(h, 'GET', fileUrl.replace(/.$/, (ch) => (ch === 'A' ? 'B' : 'A')), { cookie: alice })).status).toBe(403);
  });

  it('the uploaded master keeps its EXIF privately (proves the stripping is real)', async () => {
    const r = await h.superDb.query('SELECT original_key, delivery_key FROM ps.photo_originals WHERE photo_id = $1', [ev.photoIds[0]]);
    expect(r.rows[0].original_key).toMatch(/^originals\//);
    const master = await sharp(join(h.storageDir, r.rows[0].original_key)).metadata();
    expect(master.exif?.toString('latin1')).toMatch(/SyntheticCam/);
    expect(master.exif?.toString('latin1')).toMatch(/TEST-0/);
    const delivered = await sharp(join(h.storageDir, r.rows[0].delivery_key)).metadata();
    expect(delivered.exif).toBeUndefined();
  });

  it('refund revokes the entitlement; an issued link stops working immediately', async () => {
    const r = await call(h, 'POST', `/dev/checkout/${paidOrder}/refund`, { cookie: alice });
    expect(r.status).toBe(303);
    expect((await call(h, 'GET', `/api/orders/${paidOrder}`, { cookie: alice })).data.order.state).toBe('refunded');
    expect((await call(h, 'GET', fileUrl, { cookie: alice })).status).toBe(403);
    expect((await call(h, 'POST', '/api/downloads', { cookie: alice, json: { photoId: ev.photoIds[0] } })).status).toBe(403);
  });

  it('reporting "this is not me" suspends the grant at once', async () => {
    const r = await call(h, 'POST', `/api/my/photos/${ev.photoIds[1]}/report`, { cookie: alice, json: { message: 'não sou eu' } });
    expect(r.status).toBe(200);
    expect((await call(h, 'GET', `/api/previews/${ev.photoIds[1]}`, { cookie: alice })).status).toBe(404);
    const reqs = await h.superDb.query(`SELECT kind FROM ps.privacy_requests`);
    expect(reqs.rows.map((x) => x.kind)).toContain('wrong_photo');
  });

  it('withdrawing a photo hides it even with an active grant', async () => {
    const ev2 = await seedEvent(h, staff, { slug: 'retirada', photos: 1, link: 1 });
    await call(h, 'POST', '/api/redeem', { cookie: bob, json: { code: ev2.code } });
    expect((await call(h, 'GET', `/api/previews/${ev2.photoIds[0]}`, { cookie: bob })).status).toBe(200);
    await call(h, 'POST', '/api/admin/photos/state', { cookie: staff, json: { photoIds: ev2.photoIds, state: 'withdrawn' } });
    expect((await call(h, 'GET', `/api/previews/${ev2.photoIds[0]}`, { cookie: bob })).status).toBe(404);
  });

  it('cross-event association is refused', async () => {
    const other = await seedEvent(h, staff, { slug: 'outro-evento', photos: 1, link: 0 });
    const r = await call(h, 'POST', `/api/admin/sessions/${ev.sessionId}/photos`, { cookie: staff, json: { photoIds: other.photoIds } });
    expect(r.status).toBe(422);
  });

  it('revoked and expired codes are denied with the generic message', async () => {
    const s = await call(h, 'POST', `/api/admin/events/${ev.eventId}/sessions`, { cookie: staff, json: { ttlDays: 1 } });
    await call(h, 'POST', `/api/admin/sessions/${s.data.id}/revoke`, { cookie: staff });
    expect((await call(h, 'POST', '/api/redeem', { cookie: bob, json: { code: s.data.code } })).status).toBe(400);
    const s2 = await call(h, 'POST', `/api/admin/events/${ev.eventId}/sessions`, { cookie: staff, json: { ttlDays: 1 } });
    await h.superDb.query(`UPDATE ps.capture_sessions SET expires_at = now() - interval '1 minute' WHERE id = $1`, [s2.data.id]);
    expect((await call(h, 'POST', '/api/redeem', { cookie: bob, json: { code: s2.data.code } })).status).toBe(400);
  });

  it('concurrent redemption by two accounts has exactly one winner', async () => {
    const carol = await login(h, 'carol@example.test');
    const dave = await login(h, 'dave@example.test');
    const s = await call(h, 'POST', `/api/admin/events/${ev.eventId}/sessions`, { cookie: staff, json: { ttlDays: 1 } });
    const attempts = await Promise.all(Array.from({ length: 10 }, (_, i) =>
      call(h, 'POST', '/api/redeem', { cookie: i % 2 ? carol : dave, json: { code: s.data.code } })));
    const okBy = attempts.map((a, i) => (a.status === 200 ? (i % 2 ? 'carol' : 'dave') : null)).filter(Boolean);
    expect(new Set(okBy).size).toBe(1); // the winner may retry idempotently; the loser never succeeds
    const row = await h.superDb.query('SELECT count(DISTINCT redeemed_by)::int AS n FROM ps.capture_sessions WHERE id = $1', [s.data.id]);
    expect(row.rows[0].n).toBe(1);
  });

  it('QR payload carries the code only in the URL fragment and the plain code is not stored', async () => {
    const s = await call(h, 'POST', `/api/admin/events/${ev.eventId}/sessions`, { cookie: staff, json: {} });
    expect(s.data.redeemUrl).toMatch(/^http:\/\/localhost:5173\/resgatar#c=[0-9A-Z]{26}$/);
    expect(s.data.qrSvg).toMatch(/^<svg/);
    const plain = s.data.code.replace(/-/g, '');
    const dump = await h.superDb.query(`SELECT count(*)::int AS n FROM ps.capture_sessions WHERE encode(token_hash, 'escape') LIKE '%' || $1 || '%'`, [plain]);
    expect(dump.rows[0].n).toBe(0);
    const audit = await h.superDb.query(`SELECT count(*)::int AS n FROM ps.audit_events WHERE meta::text LIKE '%' || $1 || '%'`, [plain]);
    expect(audit.rows[0].n).toBe(0);
  });
});
