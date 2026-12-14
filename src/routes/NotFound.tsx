import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../shared/ui/useDocumentMeta.ts';

export default function NotFound() {
  useDocumentMeta({ title: 'Página não encontrada — PHOTOGRAPHER SET™', noindex: true });
  return (
    <section className="gutter grid min-h-[70svh] content-center pt-24">
      <p className="eyebrow">404</p>
      <h1 className="headline mt-4 max-w-[12ch]">Fora de quadro.</h1>
      <Link to="/" className="btn btn-ghost mt-8 justify-self-start">Voltar ao início</Link>
    </section>
  );
}
