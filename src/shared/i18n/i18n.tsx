import { createContext, useContext, type ReactNode } from 'react';
import { copy, type Locale } from '../../content/copy.ts';

const LocaleCtx = createContext<Locale>('pt');
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleCtx.Provider value={locale}>{children}</LocaleCtx.Provider>;
}
export function useLocale(): Locale {
  return useContext(LocaleCtx);
}
export function useCopy() {
  return copy[useContext(LocaleCtx)];
}
/** Prefix a path with the locale segment (pt is the default and unprefixed). */
export function useLocalePath() {
  const l = useLocale();
  return (path: string) => (l === 'pt' ? path : `/en${path === '/' ? '' : path}`);
}
