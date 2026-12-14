import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AccountGate } from '../account/AccountGate.tsx';
import { usePrivateCopy } from '../account/privateCopy.ts';
import { api, ApiFailure, brl } from '../../shared/api/client.ts';
import { useDocumentMeta } from '../../shared/ui/useDocumentMeta.ts';
import { useLocale, useLocalePath } from '../../shared/i18n/i18n.tsx';

interface Order { id: string; state: string; totalCents: number; checkoutUrl: string | null; items: { photoId: string; cents: number }[] }

export default function OrderPage() {
  const t = usePrivateCopy();
  useDocumentMeta({ title: `${t.order.eyebrow} — PHOTOGRAPHER SET`, noindex: true });
  return (
    <section className="gutter min-h-[70svh] pb-24 pt-32">
      <AccountGate>{() => <OrderView />}</AccountGate>
    </section>
  );
}

function OrderView() {
  const { id = '' } = useParams();
  const t = usePrivateCopy();
  const locale = useLocale();
  const lp = useLocalePath();
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState('');

  // Poll while pending (the webhook may land a few seconds after the redirect). Stops after 2 min.
  useEffect(() => {
    let stop = false;
    let n = 0;
    const tick = async () => {
      try {
        const r = await api<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}`);
        if (stop) return;
        setOrder(r.order);
        if (r.order.state === 'pending' && n++ < 40 && !document.hidden) setTimeout(tick, 3000);
      } catch (e) {
        if (!stop) setErr(e instanceof ApiFailure ? e.message : t.common.error);
      }
    };
    void tick();
    return () => { stop = true; };
  }, [id, t.common.error]);

  if (err) return <p className="gap-label">{err}</p>;
  if (!order) return <p className="text-ash" role="status">{t.order.checking}</p>;
  const paid = order.state === 'paid';
  return (
    <div className="max-w-xl">
      <p className="eyebrow">{t.order.eyebrow} · {order.id.slice(0, 8)}</p>
      <h1 className="headline mt-3 text-[clamp(2rem,4.5vw,3.4rem)]" aria-live="polite">{t.order.states[order.state] ?? order.state}</h1>
      <p className="mt-4 text-[18px]">{brl(order.totalCents, locale)} · {order.items.length} {t.order.items}</p>
      <p className="mt-6 text-[14px] text-ash">{t.order.note}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {order.state === 'pending' && order.checkoutUrl && <a className="btn btn-ruby" href={order.checkoutUrl}>{t.order.continue}</a>}
        <Link className={`btn ${paid ? 'btn-primary' : 'btn-ghost'}`} to={lp('/minhas-fotos')}>{t.order.gallery}</Link>
      </div>
    </div>
  );
}
