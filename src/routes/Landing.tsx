import { OpticalFilm } from '../features/story/OpticalFilm.tsx';
import { ArchiveArc } from '../features/archive/ArchiveArc.tsx';
import { RitualChapter } from '../features/ritual/RitualChapter.tsx';
import { NextFrameChapter, PhotographerChapter, RegistroChapter, StoryChapter } from '../features/story/Chapters.tsx';
import { IntroEyepiece } from '../features/intro/IntroEyepiece.tsx';
import { ChapterRail } from '../features/intro/ChapterRail.tsx';
import { StatementChapter } from '../features/statement/StatementChapter.tsx';
import { WallChapter } from '../features/wall/WallChapter.tsx';
import { ClosingChapter } from '../features/closing/ClosingChapter.tsx';
import { CameraChapter } from '../features/camera/CameraChapter.tsx';
import { useCopy } from '../shared/i18n/i18n.tsx';
import { useDocumentMeta } from '../shared/ui/useDocumentMeta.ts';

/**
 * Landing in the chapter structure studied on kinoria.studio (docs/audit/kinoria/animation-blueprints.md),
 * rebuilt with own code, own copy and own procedural assets:
 *   C1 abertura pelo visor + lente (OpticalFilm) · C2 manifesto · C3 câmera 3D (CC0) · C4–C6 ritual (rolo, visor, revelação)
 *   · C7 parede · arquivo/história/fotógrafo/registro/orçamento (commercial) · C8 créditos.
 */
export default function Landing() {
  const t = useCopy();
  useDocumentMeta({ title: t.meta.title, description: t.meta.description });
  return (
    <>
      <IntroEyepiece />
      <ChapterRail />
      <OpticalFilm />
      <StatementChapter />
      <CameraChapter />
      <RitualChapter />
      <WallChapter />
      <ArchiveArc />
      <StoryChapter />
      <PhotographerChapter />
      <RegistroChapter />
      <NextFrameChapter />
      <ClosingChapter />
    </>
  );
}
