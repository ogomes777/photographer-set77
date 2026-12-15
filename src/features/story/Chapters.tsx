/** Chapters 05–08 (docs/01-STORYBOARD.md). Editorial sections with native scroll and reveal-on-view. */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCopy, useLocale, useLocalePath } from '../../shared/i18n/i18n.tsx';
import { PROJECTS } from '../../content/projects.ts';
import { Viewfinder } from '../events/Viewfinder.tsx';
import { LensPoster } from './LensPoster.tsx';

/** Fade/rise once when entering the viewport. CSS handles reduced motion. */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] ${shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function ChapterHead({ n, label, title, id }: { n: string; label: string; title: string; id: string }) {
  return (
    <Reveal>
      <p className="eyebrow">{n} — {label}</p>
      <h2 id={id} className="headline mt-4 text-[clamp(2.4rem,6vw,6.5rem)]">{title}</h2>
    </Reveal>
  );
}

export function StoryChapter() {
  const t = useCopy().ch05;
  const locale = useLocale();
  const lp = useLocalePath();
  const project = PROJECTS[0]!;
  return (
    <section id="historia" aria-labelledby="historia-title" className="gutter grid gap-12 py-28 md:grid-cols-12">
      <div className="md:col-span-6">
        <ChapterHead n={t.n} label={t.label} title={t.title} id="historia-title" />
      </div>
      <Reveal className="md:col-span-5 md:col-start-8 md:pt-24" delay={120}>
        <p className="eyebrow">{project.category} · {project.year}</p>
        <h3 className="mt-3 font-serif text-[clamp(2rem,3.4vw,3.2rem)] italic leading-none">{project.title[locale]}</h3>
        <p className="mt-5 text-ash">{project.summary[locale]}</p>
        <Link to={lp(`/projetos/${project.slug}`)} viewTransition className="btn btn-ghost mt-8">{t.cta} →</Link>
      </Reveal>
    </section>
  );
}

export function PhotographerChapter() {
  const t = useCopy();
  return (
    <section id="fotografo" aria-labelledby="fotografo-title" className="gutter grid items-end gap-12 py-28 md:grid-cols-12">
      <Reveal className="md:col-span-5">
        <div className="relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[14px] border border-dashed border-line bg-charcoal">
          <span className="gap-label">{t.gaps.portrait}</span>
        </div>
      </Reveal>
      <div className="md:col-span-6 md:col-start-7">
        <Reveal>
          <p className="eyebrow">{t.ch06.n} — {t.ch06.label}</p>
          <h2 id="fotografo-title" className="headline mt-4 text-[clamp(3rem,8vw,8.5rem)]">{t.ch06.title}</h2>
          <p className="serif-accent mt-3 text-[clamp(1.6rem,2.6vw,2.6rem)] leading-tight">{t.ch06.subtitle}</p>
          <p className="mt-6 max-w-[48ch] text-ash">{t.ch06.body}</p>
          <p className="gap-label mt-6">{t.gaps.copy}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function RegistroChapter() {
  const t = useCopy().ch07;
  const lp = useLocalePath();
  const navigate = useNavigate();
  return (
    <section id="registro" aria-labelledby="registro-title" className="gutter grid items-center gap-12 border-y border-line py-28 md:grid-cols-12">
      <div className="md:col-span-6">
        <ChapterHead n={t.n} label={t.label} title={t.title} id="registro-title" />
        <Reveal delay={100}>
          <p className="mt-6 max-w-[46ch] text-ash">{t.body}</p>
          <Link to={lp('/resgatar')} className="btn btn-ruby mt-8">{t.cta}</Link>
        </Reveal>
      </div>
      <Reveal className="md:col-span-5 md:col-start-8" delay={160}>
        <Viewfinder onContinue={() => navigate(lp('/resgatar'))} />
      </Reveal>
    </section>
  );
}

export function NextFrameChapter() {
  const t = useCopy();
  return (
    <section id="orcamento" aria-labelledby="orcamento-title" className="relative py-28">
      <div className="gutter">
        <ChapterHead n={t.ch08.n} label={t.ch08.label} title={t.ch08.title} id="orcamento-title" />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[14px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {t.ch08.services.map((s, i) => (
            <li key={s.name} className="bg-ink p-7">
              <Reveal delay={i * 70}>
                <p className="text-sm text-ash">0{i + 1}</p>
                <h3 className="mt-6 text-2xl font-medium tracking-tight">{s.name}</h3>
                <p className="mt-3 text-[15px] text-ash">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="gap-label mt-4">{t.gaps.copy}</p>
        <div className="mt-20 grid gap-14 md:grid-cols-12">
          <Reveal className="md:col-span-5">
            <p className="serif-accent text-[clamp(1.8rem,3vw,3rem)] leading-[1.05]">“{t.ch08.manifesto}”</p>
          </Reveal>
          <div className="md:col-span-6 md:col-start-7"><QuoteForm /></div>
        </div>
      </div>
      <div className="gutter mt-28 flex items-end justify-between gap-6 overflow-hidden" aria-hidden="true">
        <p className="whitespace-nowrap text-[clamp(3rem,11.5vw,13rem)] font-[620] leading-[0.82] tracking-[-0.055em]">PHOTOGRAPHER SET<sup className="align-super text-[0.25em]">™</sup></p>
        <LensPoster className="hidden w-[9vw] shrink-0 md:block" />
      </div>
    </section>
  );
}

function QuoteForm() {
  const t = useCopy().quote;
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    // explicit payload in the server's contract (server/quotes.ts) — never the raw form field names
    const data = {
      name: text('name'), contact: text('contact'), kind: text('kind'),
      wantedOn: text('wantedOn'), city: text('city') || undefined, message: text('message') || undefined,
      consent: f.get('consent') === 'yes', website: text('website') || undefined,
    };
    setState('sending');
    try {
      const res = await fetch('/api/quotes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(String(res.status));
      setState('ok');
      form.reset();
    } catch {
      setState('error');
    }
  };
  return (
    <form onSubmit={submit} className="grid gap-4" aria-labelledby="quote-title" noValidate={false}>
      <h3 id="quote-title" className="text-xl font-medium">{t.title}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">{t.name}<input className="field" name="name" required maxLength={120} autoComplete="name" /></label>
        <label className="grid gap-1.5 text-sm">{t.contact}<input className="field" name="contact" required maxLength={160} autoComplete="email" /></label>
        <label className="grid gap-1.5 text-sm">{t.kind}
          <select className="field" name="kind" required defaultValue="">
            <option value="" disabled>—</option>
            {t.kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">{t.date}<input className="field" name="wantedOn" type="date" /></label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">{t.city}<input className="field" name="city" maxLength={80} autoComplete="address-level2" /></label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">{t.context}<textarea className="field min-h-28" name="message" maxLength={1200} /></label>
      </div>
      {/* honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-3 text-sm text-ash"><input type="checkbox" name="consent" value="yes" required className="mt-1 h-5 w-5 accent-[var(--color-ruby)]" />{t.consent}</label>
      <div className="flex flex-wrap items-center gap-4">
        <button className="btn btn-primary" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
        <p role="status" aria-live="polite" className="text-sm">{state === 'ok' ? t.ok : state === 'error' ? t.error : ''}</p>
      </div>
    </form>
  );
}
