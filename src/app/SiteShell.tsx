import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LocaleProvider, useCopy, useLocale, useLocalePath } from '../shared/i18n/i18n.tsx';
import type { Locale } from '../content/copy.ts';
import { useAlternates } from '../shared/ui/useDocumentMeta.ts';

function Header() {
  const t = useCopy();
  const locale = useLocale();
  const lp = useLocalePath();
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => setOpen(false), [pathname, hash]);
  // the guided film (features/film) travels to in-page links itself, without a hash change: close the menu then
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('film:travel', close);
    return () => window.removeEventListener('film:travel', close);
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    if (open) html.dataset.menuOpen = ''; else delete html.dataset.menuOpen;
    return () => { delete html.dataset.menuOpen; };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open]);
  const other: Locale = locale === 'pt' ? 'en' : 'pt';
  const swap = other === 'en' ? `/en${pathname === '/' ? '' : pathname}` : pathname.replace(/^\/en/, '') || '/';
  const home = lp('/');
  const links = [
    { href: `${home}#arquivo`, label: t.nav.work },
    { href: `${home}#fotografo`, label: t.nav.photographer },
    { href: `${home}#orcamento`, label: t.nav.quote },
  ];
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,height] duration-500 ${scrolled || open ? 'bg-ink/80 backdrop-blur-md' : ''}`}>
      <div className="gutter flex h-[72px] items-center justify-between gap-6">
        <Link to={home} className="flex items-baseline gap-2 text-[15px] font-[650] tracking-[-0.02em]" aria-label={t.shell.home}>
          PHOTOGRAPHER SET<sup className="text-[9px]">™</sup>
        </Link>
        <nav aria-label={t.shell.mainNav} className="hidden items-center gap-7 text-[14px] md:flex">
          {links.map((l) => <a key={l.href} href={l.href} className="text-ash transition-colors hover:text-paper">{l.label}</a>)}
          <NavLink to={lp('/resgatar')} className="text-paper underline decoration-ruby decoration-2 underline-offset-[6px]">{t.nav.myPhotos}</NavLink>
          <Link to={swap} hrefLang={other === 'en' ? 'en' : 'pt-BR'} lang={other === 'en' ? 'en' : 'pt-BR'} className="rounded-full border border-line px-3 py-1 text-[12px] tracking-[0.12em] text-ash hover:text-paper" aria-label={t.nav.langLabel}>{t.nav.lang}</Link>
        </nav>
        <button type="button" className="btn btn-ghost min-h-11 md:hidden" aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen((v) => !v)}>
          {open ? t.nav.close : t.nav.menu}
        </button>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label={t.shell.mainNav} className="gutter grid gap-1 pb-8 text-2xl md:hidden">
          {links.map((l) => <a key={l.href} href={l.href} className="py-2">{l.label}</a>)}
          <Link to={lp('/resgatar')} className="py-2 text-ruby-bright">{t.nav.myPhotos}</Link>
          <Link to={swap} className="py-2 text-base text-ash" aria-label={t.nav.langLabel}>{t.nav.lang}</Link>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const t = useCopy();
  return (
    <footer className="gutter flex flex-wrap items-center justify-between gap-4 border-t border-line py-10 text-[13px] text-ash">
      <p>© {new Date().getFullYear()} PHOTOGRAPHER SET™ · Pedro Masson. {t.footer.rights}</p>
      <p>{t.brand.powered}</p>
      <p className="gap-label">{t.footer.lab}</p>
    </footer>
  );
}

export function SiteShell({ locale }: { locale: Locale }) {
  return (
    <LocaleProvider locale={locale}>
      <ShellInner locale={locale} />
    </LocaleProvider>
  );
}

function ShellInner({ locale }: { locale: Locale }) {
  const t = useCopy();
  const { pathname, hash } = useLocation();
  useAlternates(pathname);
  useEffect(() => {
    document.documentElement.lang = locale === 'en' ? 'en' : 'pt-BR';
  }, [locale]);
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">{t.skip}</a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
