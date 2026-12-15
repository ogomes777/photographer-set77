import { OpticalFilm } from '../features/story/OpticalFilm.tsx';
import { ArchiveArc } from '../features/archive/ArchiveArc.tsx';
import { RitualChapter } from '../features/ritual/RitualChapter.tsx';
import { NextFrameChapter, PhotographerChapter, RegistroChapter, StoryChapter } from '../features/story/Chapters.tsx';
import { useCopy } from '../shared/i18n/i18n.tsx';
import { useDocumentMeta } from '../shared/ui/useDocumentMeta.ts';

export default function Landing() {
  const t = useCopy();
  useDocumentMeta({ title: t.meta.title, description: t.meta.description });
  return (
    <>
      <OpticalFilm />
      <RitualChapter />
      <ArchiveArc />
      <StoryChapter />
      <PhotographerChapter />
      <RegistroChapter />
      <NextFrameChapter />
    </>
  );
}
