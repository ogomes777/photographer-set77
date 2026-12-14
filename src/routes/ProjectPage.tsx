import { Link, useParams } from 'react-router-dom';
import { projectBySlug } from '../content/projects.ts';
import { useCopy, useLocale, useLocalePath } from '../shared/i18n/i18n.tsx';
import { useDocumentMeta } from '../shared/ui/useDocumentMeta.ts';
import { LensPoster } from '../features/story/LensPoster.tsx';
import NotFound from './NotFound.tsx';

export default function ProjectPage() {
  const { slug = '' } = useParams();
  const project = projectBySlug(slug);
  const locale = useLocale();
  const lp = useLocalePath();
  const t = useCopy();
  useDocumentMeta({ title: project ? `${project.title[locale]} — PHOTOGRAPHER SET™` : 'PHOTOGRAPHER SET™', description: project?.summary[locale] });
  if (!project) return <NotFound />;
  return (
    <article className="pb-24 pt-32">
      <header className="gutter grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <Link to={`${lp('/')}#arquivo`} className="text-sm text-ash hover:text-paper">← {t.ch04.title}</Link>
          <p className="eyebrow mt-10">{project.category} · {project.year}</p>
          <h1 className="headline mt-4">{project.title[locale]}</h1>
          <p className="mt-6 max-w-[56ch] text-lg text-ash">{project.summary[locale]}</p>
        </div>
      </header>
      <figure className="gutter mt-16">
        <div style={{ viewTransitionName: 'project-frame' }} className="grain relative grid aspect-[16/9] place-items-center overflow-hidden rounded-[14px] bg-[radial-gradient(circle_at_50%_40%,#1c0b0e,#070708_70%)]">
          <LensPoster className="w-[min(46vw,420px)]" />
        </div>
        <figcaption className="mt-3 text-sm text-ash">Poster vetorial da lente procedural · {project.rights}</figcaption>
      </figure>
      <section className="gutter mt-20 grid gap-10 md:grid-cols-3" aria-label="Processo">
        {[
          ['Contexto', 'O kit de produção não trazia filmagem nem fotografias autorais aprovadas. Em vez de usar imagens de terceiros, a passagem pela lente foi construída como um objeto óptico próprio.'],
          ['Abordagem', 'Elementos de vidro com superfícies esféricas, revestimento com interferência de filme fino, diafragma de nove lâminas e um feixe de luz que percorre o eixo. Uma única linha do tempo controla tudo, reversível.'],
          ['Próximo passo', 'Substituir o estudo procedural pela fotografia hero real de Pedro (shot E) e pela filmagem live-action (shots A–C), mantendo o mesmo eixo e a mesma máscara.'],
        ].map(([h, p]) => (
          <div key={h}>
            <h2 className="text-xl font-medium">{h}</h2>
            <p className="mt-3 text-ash">{p}</p>
          </div>
        ))}
      </section>
      <p className="gutter mt-12 text-sm text-ash">{project.credits}</p>
    </article>
  );
}
