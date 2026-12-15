import { useLocale } from '../../shared/i18n/i18n.tsx';
import { ritualCopy, type RitualCopy } from '../../content/ritual-copy.ts';

export function useRitualCopy(): RitualCopy {
  return ritualCopy[useLocale()];
}
