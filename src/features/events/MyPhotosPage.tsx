import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AccountBar, AccountGate } from '../account/AccountGate.tsx';
import { usePrivateCopy } from '../account/privateCopy.ts';
import { api, ApiFailure, brl, newIdempotencyKey } from '../../shared/api/client.ts';
import { useDocumentMeta } from '../../shared/ui/useDocumentMeta.ts';
import { useLocale, useLocalePath } from '../../shared/i18n/i18n.tsx';

interface Photo {
  id: string; eventName: string; eventSlug: string; width: number; height: number;
  priceCents: number | null; entitled: boolean; previewUrl: string;
}
interface OrderRow { id: string; state: string; totalCents: number }

export default function MyPhotosPage() {
  const t = usePrivateCopy();
  useDocumentMeta({ title: `${t.gallery.eyebrow} — PHOTOGRAPHER SET`, noindex: true });
  return (
    <section className="gutter min-h-[80svh] pb-40 pt-32">
      <p className="eyebrow">{t.gallery.eyebrow}</p>
      <h1 className="headline mt-3 text-[clamp(2.2rem,5vw,4rem)]">{t.gallery.title}</h1>
      <p className="mt-4 max-w-2xl text-ash">{t.gallery.lead}</p>
      <div className="mt-10">
        <AccountGate>
          {(user, refresh) => (
            <div className="grid gap-10">
              <AccountBar user={user} refresh={refresh} />
              <Gallery />
            </div>
          )}
        </AccountGate>
      </div>
    </section>
  );
}

function Gallery() {
  const t = usePrivateCopy().gallery;
  const common = usePrivateCopy().common;
  const locale = useLocale();
  const lp = useLocalePath();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [total, setTotal] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  // One idempotency key per distinct selection: double clicks / retries never create two orders.
  const keyRef = useRef<{ sel: string; key: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [p, o] = await Promise.all([
        api<{ photos: Photo[] }>('/api/my/photos'),
        api<{ orders: OrderRow[] }>('/api/my/orders'),
      ]);
      setPhotos(p.photos);
      setOrders(o.orders);
    } catch (e) {
      setStatus(e instanceof ApiFailure ? e.message : common.error);
      setPhotos([]);
    }
  }, [common.error]);
  useEffect(() => { void load(); }, [load]);

  // The displayed total always comes from the server quote, never from client arithmetic.
  const selKey = useMemo(() => [...selected].sort().join(','), [selected]);
  useEffect(() => {
    if (!selKey) { setTotal(null); return; }
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      api<{ totalCents: number }>('/api/cart/quote', { json: { photoIds: selKey.split(',') }, signal: ctrl.signal })
        .then((r) => setTotal(r.totalCents))
        .catch((e) => { if ((e as Error).name !== 'AbortError') { setTotal(null); setStatus(e instanceof ApiFailure ? e.message : common.error); } });
    }, 200);
    return () => { clearTimeout(id); ctrl.abort(); };
  }, [selKey, common.error]);

  const toggle = (id: string) => setSelected((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  const checkout = async () => {
    if (!selKey) return;
    if (keyRef.current?.sel !== selKey) keyRef.current = { sel: selKey, key: newIdempotencyKey() };
    setBusy(true); setStatus('');
    try {
      const r = await api<{ orderId: string; checkoutUrl: string | null }>('/api/orders', {
        json: { photoIds: selKey.split(','), idempotencyKey: keyRef.current.key },
      });
      window.location.assign(r.checkoutUrl ?? lp(`/pedido/${r.orderId}`));
    } catch (e) {
      setStatus(e instanceof ApiFailure ? e.message : common.error);
      setBusy(false);
    }
  };

  const download = async (id: string) => {
    setStatus(t.downloading);
    try {
      const r = await api<{ url: string }>('/api/downloads', { json: { photoId: id } });
      window.location.assign(r.url);
      setStatus('');
    } catch (e) {
      setStatus(e instanceof ApiFailure ? e.message : common.error);
    }
  };

  const report = async (id: string) => {
    if (!window.confirm(t.reportConfirm)) return;
    try {
      await api(`/api/my/photos/${id}/report`, { json: {} });
      setSelected((s) => { const n = new Set(s); n.delete(id); return n; });
      setStatus(t.reported);
      await load();
    } catch (e) {
      setStatus(e instanceof ApiFailure ? e.message : common.error);
    }
  };

  const privacy = async () => {
    try {
      await api('/api/privacy/requests', { json: { kind: 'access' } });
      setStatus(t.privacySent);
    } catch (e) {
      setStatus(e instanceof ApiFailure ? e.message : common.error);
    }
  };

  if (!photos) return <p className="text-ash" role="status">{common.loading}</p>;

  const groups = new Map<string, Photo[]>();
  for (const p of photos) groups.set(p.eventName, [...(groups.get(p.eventName) ?? []), p]);

  return (
    <div className="grid gap-14">
      <p role="status" aria-live="polite" className="min-h-[1.4em] text-[14px] text-paper">{status}</p>
      {photos.length === 0 && (
        <div className="grid max-w-lg gap-4">
          <p className="text-ash">{t.empty}</p>
          <Link className="btn btn-ruby w-fit" to={lp('/resgatar')}>{t.redeem}</Link>
        </div>
      )}
      {[...groups].map(([eventName, list]) => (
        <section key={eventName} aria-labelledby={`ev-${list[0]!.eventSlug}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
            <h2 id={`ev-${list[0]!.eventSlug}`} className="text-[20px] font-medium">{eventName}</h2>
            <p className="text-[13px] text-ash">
              {list[0]!.priceCents ? `${brl(list[0]!.priceCents, locale)} ${t.priceEach}` : t.noPrice}
            </p>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((p, i) => {
              const isSel = selected.has(p.id);
              return (
                <li key={p.id} className="group relative">
                  <figure className={`overflow-hidden rounded-[12px] border transition-colors ${isSel ? 'border-ruby' : 'border-line'}`}>
                    <img src={p.previewUrl} width={p.width} height={p.height} loading={i < 4 ? 'eager' : 'lazy'} decoding="async"
                      alt={t.alt(i + 1, eventName)} className="aspect-[4/3] h-auto w-full bg-charcoal object-cover"
                      draggable={false} onContextMenu={(e) => e.preventDefault()} />
                    <figcaption className="flex flex-wrap items-center gap-2 p-3 text-[13px]">
                      {p.entitled ? (
                        <>
                          <span className="text-ash">{t.owned}</span>
                          <button type="button" className="btn btn-primary min-h-[40px] w-full text-[14px]" onClick={() => download(p.id)}>{t.download}</button>
                        </>
                      ) : (
                        <label className={`flex min-h-[40px] w-full cursor-pointer items-center gap-2 ${p.priceCents ? '' : 'pointer-events-none opacity-50'}`}>
                          <input type="checkbox" className="h-5 w-5 accent-[#b61f2c]" checked={isSel} disabled={!p.priceCents}
                            onChange={() => toggle(p.id)} aria-label={`${t.select}: ${t.alt(i + 1, eventName)}`} />
                          {isSel ? t.selected : t.select}
                        </label>
                      )}
                      <button type="button" className="text-left text-[12px] text-ash underline" onClick={() => report(p.id)}>{t.report}</button>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {orders.length > 0 && (
        <section aria-labelledby="orders-h">
          <h2 id="orders-h" className="eyebrow">{t.orders}</h2>
          <ul className="mt-4 grid gap-2 text-[14px]">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap gap-4">
                <Link className="underline" to={lp(`/pedido/${o.id}`)}>{t.viewOrder} {o.id.slice(0, 8)}</Link>
                <span className="text-ash">{brl(o.totalCents, locale)} · {o.state}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <button type="button" className="w-fit text-[13px] text-ash underline" onClick={privacy}>{t.privacy}</button>

      {selected.size > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 backdrop-blur" role="region" aria-label={t.total}>
          <div className="gutter flex flex-wrap items-center justify-between gap-4 py-4">
            <p className="text-[15px]">
              {selected.size} · {t.total}: <strong>{total === null ? '…' : brl(total, locale)}</strong>
            </p>
            <div className="flex gap-3">
              <button type="button" className="btn btn-ghost" onClick={() => setSelected(new Set())}>{t.clear}</button>
              <button type="button" className="btn btn-ruby" onClick={checkout} disabled={busy || total === null}>{t.buy}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
