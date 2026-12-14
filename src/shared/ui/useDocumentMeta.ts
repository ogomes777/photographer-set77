import { useEffect } from 'react';

/** Per-route title/description/robots (SPA). Private routes pass noindex — never relied on as security. */
export function useDocumentMeta({ title, description, noindex = false }: { title: string; description?: string; noindex?: boolean }) {
  useEffect(() => {
    document.title = title;
    const set = (name: string, content: string) => {
      let m = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!m) { m = document.createElement('meta'); m.name = name; document.head.appendChild(m); }
      m.content = content;
    };
    if (description) set('description', description);
    set('robots', noindex ? 'noindex, nofollow' : 'index, follow');
  }, [title, description, noindex]);
}

/** hreflang alternates for the current path (pt default, en under /en). */
export function useAlternates(pathname: string) {
  useEffect(() => {
    const base = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    const entries: [string, string][] = [['pt-BR', base], ['en', base === '/' ? '/en' : `/en${base}`]];
    const nodes = entries.map(([lang, href]) => {
      const l = document.createElement('link');
      l.rel = 'alternate'; l.hreflang = lang; l.href = href;
      document.head.appendChild(l);
      return l;
    });
    return () => nodes.forEach((n) => n.remove());
  }, [pathname]);
}
