import { useEffect } from 'react';
import { HTML_LANG, LOCALES, localePath } from '../../content/seo.ts';

/**
 * Per-route <head> for client-side navigation. The first paint of public routes comes from the
 * prerendered HTML (scripts/prerender.ts); this keeps it in step while the SPA navigates.
 * Private routes pass noindex — never relied on as security (the API authorises every request).
 */
export function useDocumentMeta({ title, description, noindex = false }: { title: string; description?: string; noindex?: boolean }) {
  useEffect(() => {
    document.title = title;
    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
    }
    setMeta('property', 'og:title', title);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  }, [title, description, noindex]);
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let m = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!m) {
    m = document.createElement('meta');
    m.setAttribute(attr, key);
    document.head.appendChild(m);
  }
  m.content = content;
}

/** canonical + hreflang alternates (absolute, on the origin actually serving the page). */
export function useAlternates(pathname: string) {
  useEffect(() => {
    const base = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    const origin = window.location.origin;
    // the prerendered entry already carries these for the first route; replace, never duplicate
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((n) => n.remove());
    const nodes: HTMLLinkElement[] = [];
    const add = (rel: string, href: string, hreflang?: string) => {
      const l = document.createElement('link');
      l.rel = rel;
      l.href = href;
      if (hreflang) l.hreflang = hreflang;
      document.head.appendChild(l);
      nodes.push(l);
    };
    add('canonical', origin + pathname);
    for (const l of LOCALES) add('alternate', origin + localePath(l, base), HTML_LANG[l]);
    add('alternate', origin + localePath('pt', base), 'x-default');
    return () => nodes.forEach((n) => n.remove());
  }, [pathname]);
}
