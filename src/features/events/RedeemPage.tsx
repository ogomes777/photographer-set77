import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AccountBar, AccountGate } from '../account/AccountGate.tsx';
import { usePrivateCopy } from '../account/privateCopy.ts';
import { Viewfinder } from './Viewfinder.tsx';
import { api, ApiFailure } from '../../shared/api/client.ts';
import { useDocumentMeta } from '../../shared/ui/useDocumentMeta.ts';
import { useLocalePath } from '../../shared/i18n/i18n.tsx';

/** Reads `#c=CODE` from the QR link once and immediately removes it from the address bar,
 *  so the code never reaches server logs, Referer headers, history sync or analytics. */
function takeCodeFromFragment(): string {
  if (typeof window === 'undefined') return '';
  const m = /^#c=([0-9A-Za-z-]{20,40})$/.exec(window.location.hash);
  if (!m?.[1]) return '';
  history.replaceState(history.state, '', window.location.pathname + window.location.search);
  return m[1].toUpperCase();
}

export default function RedeemPage() {
  const t = usePrivateCopy();
  const lp = useLocalePath();
  const [initial] = useState(takeCodeFromFragment);
  useDocumentMeta({ title: `${t.redeem.title} — PHOTOGRAPHER SET`, noindex: true });
  return (
    <section className="gutter grid min-h-[80svh] gap-14 pb-24 pt-32 lg:grid-cols-[1fr_minmax(0,30rem)]">
      <div>
        <p className="eyebrow">{t.redeem.eyebrow}</p>
        <h1 className="headline mt-3 text-[clamp(2.2rem,5vw,4rem)]">{t.redeem.title}</h1>
        <p className="mt-4 max-w-xl text-ash">{t.redeem.lead}</p>
        <div className="mt-10">
          <AccountGate>
            {(user, refresh) => (
              <div className="grid gap-8">
                <AccountBar user={user} refresh={refresh} />
                <RedeemForm initial={initial} galleryPath={lp('/minhas-fotos')} />
              </div>
            )}
          </AccountGate>
        </div>
        <p className="mt-10 max-w-xl text-[13px] text-ash">{t.redeem.lost}</p>
      </div>
      <aside aria-label={t.redeem.optional}>
        <p className="eyebrow mb-4">{t.redeem.optional}</p>
        <Viewfinder onContinue={() => document.getElementById('redeem-code')?.focus()} />
      </aside>
    </section>
  );
}

function RedeemForm({ initial, galleryPath }: { initial: string; galleryPath: string }) {
  const t = usePrivateCopy().redeem;
  const [code, setCode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const live = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (result) live.current?.focus(); }, [result]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setResult(null);
    try {
      const r = await api<{ linked: number; event: string | null; already: boolean }>('/api/redeem', { json: { code } });
      setResult({ ok: true, text: r.already ? t.already : t.ok(r.linked, r.event) });
      setCode('');
    } catch (err) {
      setResult({ ok: false, text: err instanceof ApiFailure ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="grid max-w-md gap-3">
      {initial && <p className="text-[14px] text-ash">{t.fromQr}</p>}
      <label className="grid gap-2 text-[14px]" htmlFor="redeem-code">{t.code}</label>
      <input id="redeem-code" className="field font-mono tracking-[0.12em]" autoComplete="off" autoCapitalize="characters" spellCheck={false}
        required maxLength={40} placeholder={t.placeholder} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      <button className="btn btn-ruby" disabled={busy || code.replace(/[^0-9A-Z]/g, '').length < 26}>{t.submit}</button>
      <p ref={live} tabIndex={-1} role="status" className={`min-h-[1.4em] text-[15px] outline-none ${result?.ok ? 'text-paper' : 'text-ruby-bright'}`}>
        {result?.text}
      </p>
      {result?.ok && <Link to={galleryPath} className="btn btn-primary">{t.goGallery}</Link>}
    </form>
  );
}
