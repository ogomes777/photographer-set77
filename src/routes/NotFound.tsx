import { Link } from 'react-router-dom';
import { useCopy, useLocalePath } from '../shared/i18n/i18n.tsx';
import { useDocumentMeta } from '../shared/ui/useDocumentMeta.ts';

export default function NotFound() {
  const t = useCopy().notFound;
  const lp = useLocalePath();
  useDocumentMeta({ title: `${t.title} — PHOTOGRAPHER SET™`, noindex: true });
  return (
    <section className="gutter grid min-h-[70svh] content-center pt-24">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="headline mt-4 max-w-[12ch]">{t.heading}</h1>
      <Link to={lp('/')} className="btn btn-ghost mt-8 justify-self-start">{t.back}</Link>
    </section>
  );
}
