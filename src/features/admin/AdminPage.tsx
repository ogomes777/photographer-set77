/**
 * Operations console (staff only; the server re-checks every call — this UI is not security).
 * Flow: evento → preço → importação → curadoria → sessão/QR → associação → publicação.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AccountBar, AccountGate } from '../account/AccountGate.tsx';
import { api, ApiFailure, brl } from '../../shared/api/client.ts';
import { useDocumentMeta } from '../../shared/ui/useDocumentMeta.ts';

interface EventRow { id: string; slug: string; name: string; visibility: string; photos: number; published: number; sessions: number; priceCents: number | null }
interface SessionRow { id: string; label: string | null; state: string; expiresAt: string; redeemed: boolean; photoIds: string[]; firstFile: string | null; lastFile: string | null }
interface PhotoRow { id: string; state: string; width: number; height: number; originalName: string | null }
interface Issued { id: string; code: string; redeemUrl: string; qrSvg: string }

const msgOf = (e: unknown) => (e instanceof ApiFailure ? e.message : 'Erro inesperado.');

export default function AdminPage() {
  useDocumentMeta({ title: 'Operação — PHOTOGRAPHER SET', noindex: true });
  return (
    <section className="gutter min-h-[80svh] pb-24 pt-32">
      <p className="eyebrow">Operação · equipe</p>
      <h1 className="headline mt-3 text-[clamp(2rem,4.5vw,3.4rem)]">Eventos e fotografias</h1>
      <div className="mt-8">
        <AccountGate staffOnly>
          {(user, refresh) => (
            <div className="grid gap-10">
              <AccountBar user={user} refresh={refresh} />
              <Console />
            </div>
          )}
        </AccountGate>
      </div>
    </section>
  );
}

function Console() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const load = useCallback(async () => {
    try { setEvents((await api<{ events: EventRow[] }>('/api/admin/events')).events); } catch (e) { setStatus(msgOf(e)); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const r = await api<{ id: string }>('/api/admin/events', { json: {
        slug: String(f.get('slug')), name: String(f.get('name')), city: String(f.get('city') || '') || undefined,
        startsOn: String(f.get('startsOn') || '') || undefined, visibility: String(f.get('visibility')),
      } });
      e.currentTarget?.reset();
      setStatus('Evento criado.');
      await load();
      setOpen(r.id);
    } catch (err) { setStatus(msgOf(err)); }
  };

  return (
    <div className="grid gap-12">
      <p role="status" aria-live="polite" className="min-h-[1.4em] text-[14px]">{status}</p>
      <details className="rounded-[14px] border border-line p-5">
        <summary className="cursor-pointer font-medium">Novo evento</summary>
        <form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={create}>
          <label className="grid gap-1 text-[13px]">Nome<input className="field" name="name" required maxLength={120} /></label>
          <label className="grid gap-1 text-[13px]">Endereço (slug)<input className="field" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} /></label>
          <label className="grid gap-1 text-[13px]">Cidade<input className="field" name="city" maxLength={80} /></label>
          <label className="grid gap-1 text-[13px]">Data<input className="field" name="startsOn" type="date" /></label>
          <label className="grid gap-1 text-[13px]">Visibilidade
            <select className="field" name="visibility" defaultValue="hidden">
              <option value="hidden">Oculto</option><option value="unlisted">Não listado</option><option value="public">Público (sem nomes de pessoas)</option>
            </select>
          </label>
          <div className="flex items-end"><button className="btn btn-primary">Criar evento</button></div>
        </form>
      </details>

      <table className="w-full text-left text-[14px]">
        <caption className="sr-only">Eventos</caption>
        <thead className="text-ash"><tr><th className="py-2 font-normal">Evento</th><th className="font-normal">Fotos</th><th className="font-normal">Publicadas</th><th className="font-normal">Sessões</th><th className="font-normal">Preço</th><th /></tr></thead>
        <tbody>
          {events.map((ev) => (
            <tr key={ev.id} className="border-t border-line">
              <td className="py-3">{ev.name} <span className="text-ash">· {ev.visibility}</span></td>
              <td>{ev.photos}</td><td>{ev.published}</td><td>{ev.sessions}</td>
              <td>{ev.priceCents ? brl(ev.priceCents) : '—'}</td>
              <td className="text-right"><button type="button" className="underline" aria-expanded={open === ev.id} onClick={() => setOpen(open === ev.id ? null : ev.id)}>{open === ev.id ? 'Fechar' : 'Abrir'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {open && <EventDetail key={open} id={open} onChange={load} />}
    </div>
  );
}

function EventDetail({ id, onChange }: { id: string; onChange: () => void }) {
  const [data, setData] = useState<{ event: EventRow & { city: string | null }; sessions: SessionRow[]; photos: PhotoRow[] } | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState('');
  const [issued, setIssued] = useState<Issued | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try { setData(await api(`/api/admin/events/${id}`)); } catch (e) { setStatus(msgOf(e)); }
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); setStatus(ok); await load(); onChange(); } catch (e) { setStatus(msgOf(e)); }
  };

  if (!data) return <p className="text-ash">Carregando…</p>;
  const ids = [...sel];

  const upload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('files') as HTMLInputElement;
    const files = [...(input.files ?? [])];
    setUploading(true);
    const summary: string[] = [];
    for (let i = 0; i < files.length; i += 6) {
      const fd = new FormData();
      files.slice(i, i + 6).forEach((f) => fd.append('files', f));
      try {
        const r = await api<{ results: { name: string; status: string; reason?: string }[] }>(`/api/admin/events/${id}/photos`, { body: fd, method: 'POST' });
        r.results.forEach((x) => summary.push(`${x.name}: ${x.status}${x.reason ? ` (${x.reason})` : ''}`));
      } catch (err) { summary.push(msgOf(err)); }
      setStatus(`Importando… ${Math.min(i + 6, files.length)}/${files.length}`);
    }
    setUploading(false);
    input.value = '';
    setStatus(summary.join(' · '));
    await load(); onChange();
  };

  const issue = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const r = await api<Issued>(`/api/admin/events/${id}/sessions`, { json: {
        label: String(f.get('label') || '') || undefined, ttlDays: Number(f.get('ttlDays') || 30),
        firstFile: String(f.get('firstFile') || '') || undefined, lastFile: String(f.get('lastFile') || '') || undefined,
      } });
      setIssued(r);
      await load(); onChange();
    } catch (err) { setStatus(msgOf(err)); }
  };

  return (
    <div className="grid gap-10 rounded-[18px] border border-line p-5 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Evento</p><h2 className="mt-2 text-[24px] font-medium">{data.event.name}</h2></div>
        <form className="flex items-end gap-2" onSubmit={(e) => {
          e.preventDefault();
          const cents = Math.round(Number(new FormData(e.currentTarget).get('price')) * 100);
          void act(() => api(`/api/admin/events/${id}/price`, { method: 'PUT', json: { cents } }), 'Preço atualizado.');
        }}>
          <label className="grid gap-1 text-[13px]">Preço por foto (R$)
            <input className="field w-36" name="price" type="number" min="0.01" step="0.01" required defaultValue={data.event.priceCents ? data.event.priceCents / 100 : ''} />
          </label>
          <button className="btn btn-ghost">Salvar preço</button>
        </form>
      </header>
      <p className="text-[13px] text-ash">O preço é definido pela equipe e recalculado no servidor em cada pedido. Nenhum valor padrão é inventado.</p>
      <p role="status" aria-live="polite" className="min-h-[1.4em] text-[14px]">{status}</p>

      <form onSubmit={upload} className="grid gap-3 sm:flex sm:items-end">
        <label className="grid gap-1 text-[13px]">Importar arquivos (JPEG/PNG/WebP/TIFF, até 40 MB cada)
          <input className="field" name="files" type="file" multiple required accept="image/jpeg,image/png,image/webp,image/tiff" />
        </label>
        <button className="btn btn-primary" disabled={uploading}>{uploading ? 'Importando…' : 'Importar'}</button>
      </form>

      <section aria-label="Curadoria">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-ash">{sel.size} selecionada(s)</span>
          {(['reviewed', 'published', 'withdrawn'] as const).map((s) => (
            <button key={s} type="button" className="btn btn-ghost min-h-[38px] text-[13px]" disabled={!sel.size}
              onClick={() => act(() => api('/api/admin/photos/state', { json: { photoIds: ids, state: s } }), `Estado: ${s}`)}>
              {s === 'reviewed' ? 'Marcar revisadas' : s === 'published' ? 'Publicar' : 'Retirar'}
            </button>
          ))}
          <button type="button" className="text-[13px] underline" onClick={() => setSel(new Set(data.photos.map((p) => p.id)))}>Selecionar todas</button>
          <button type="button" className="text-[13px] underline" onClick={() => setSel(new Set())}>Limpar</button>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {data.photos.map((p) => (
            <li key={p.id}>
              <label className={`block cursor-pointer overflow-hidden rounded-[10px] border ${sel.has(p.id) ? 'border-ruby' : 'border-line'}`}>
                <img src={`/api/admin/photos/${p.id}/preview`} width={p.width} height={p.height} loading="lazy" alt={`Prévia de ${p.originalName ?? p.id}`}
                  className="aspect-[4/3] h-auto w-full bg-charcoal object-cover" />
                <span className="flex items-center gap-2 p-2 text-[11px]">
                  <input type="checkbox" checked={sel.has(p.id)} onChange={() => setSel((s) => { const n = new Set(s); if (n.has(p.id)) n.delete(p.id); else n.add(p.id); return n; })} />
                  <span className="truncate">{p.originalName}</span>
                </span>
                <span className="block px-2 pb-2 text-[11px] text-ash">{p.state}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Sessões individuais" className="grid gap-5">
        <h3 className="eyebrow">Sessões individuais (QR / código)</h3>
        <form className="grid gap-3 sm:grid-cols-5" onSubmit={issue}>
          <label className="grid gap-1 text-[13px]">Rótulo interno (sem nome/dados pessoais)<input className="field" name="label" maxLength={80} placeholder="ex.: mesa 3, 14h" /></label>
          <label className="grid gap-1 text-[13px]">Primeiro arquivo<input className="field" name="firstFile" maxLength={200} /></label>
          <label className="grid gap-1 text-[13px]">Último arquivo<input className="field" name="lastFile" maxLength={200} /></label>
          <label className="grid gap-1 text-[13px]">Validade (dias)<input className="field" name="ttlDays" type="number" min={1} max={365} defaultValue={30} /></label>
          <div className="flex items-end"><button className="btn btn-ruby">Emitir código</button></div>
        </form>
        {issued && (
          <div className="grid gap-4 rounded-[14px] border border-ruby p-5 sm:grid-cols-[180px_1fr]" role="dialog" aria-label="Código emitido">
            <img src={`data:image/svg+xml;utf8,${encodeURIComponent(issued.qrSvg)}`} width={180} height={180} alt="QR code do resgate" className="rounded bg-white" />
            <div className="grid content-start gap-2">
              <p className="text-[13px] text-ash">Exibido uma única vez — o servidor guarda apenas um hash. Entregue o cartão impresso à pessoa fotografada.</p>
              <p className="font-mono text-[18px] tracking-[0.12em]">{issued.code}</p>
              <div className="flex gap-3"><button type="button" className="btn btn-ghost" onClick={() => window.print()}>Imprimir cartão</button>
                <button type="button" className="btn btn-primary" onClick={() => setIssued(null)}>Concluído</button></div>
            </div>
          </div>
        )}
        <ul className="grid gap-2 text-[14px]">
          {data.sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-2">
              <span className="font-mono text-[12px] text-ash">{s.id.slice(0, 8)}</span>
              <span>{s.label ?? '—'}</span>
              <span className="text-ash">{s.state}{s.redeemed ? ' · resgatada' : ''} · {s.photoIds.length} foto(s)</span>
              {s.firstFile && <span className="text-ash">{s.firstFile} → {s.lastFile}</span>}
              <button type="button" className="btn btn-ghost min-h-[34px] text-[12px]" disabled={!sel.size || s.state === 'revoked'}
                onClick={() => act(() => api(`/api/admin/sessions/${s.id}/photos`, { json: { photoIds: ids } }), 'Fotos associadas (revisão humana registrada).')}>
                Associar {sel.size || ''} selecionada(s)
              </button>
              {s.state !== 'revoked' && (
                <button type="button" className="text-[12px] text-ruby-bright underline"
                  onClick={() => window.confirm('Revogar a sessão e suspender os acessos vinculados?') && act(() => api(`/api/admin/sessions/${s.id}/revoke`, { json: {} }), 'Sessão revogada.')}>
                  Revogar
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
