import { useLocale } from '../../shared/i18n/i18n.tsx';
import { privateCopy, type PrivateCopy } from '../../content/private-copy.ts';

export function usePrivateCopy(): PrivateCopy {
  return privateCopy[useLocale()];
}
