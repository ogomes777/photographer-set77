import { useLocale } from '../../shared/i18n/i18n.tsx';
import { chaptersCopy, type ChaptersCopy } from '../../content/chapters-copy.ts';

export function useChaptersCopy(): ChaptersCopy {
  return chaptersCopy[useLocale()];
}
