import { Navigate, useSearchParams } from 'react-router-dom';
import { AccountGate } from '../account/AccountGate.tsx';
import { usePrivateCopy } from '../account/privateCopy.ts';
import { useDocumentMeta } from '../../shared/ui/useDocumentMeta.ts';
import { useLocalePath } from '../../shared/i18n/i18n.tsx';

/** Only same-site relative paths are accepted as a post-login destination (no open redirect). */
function safeNext(raw: string | null): string {
  return raw && /^\/(?!\/)[\w\-/]*$/.test(raw) ? raw : '/minhas-fotos';
}

export default function SignInPage() {
  const t = usePrivateCopy();
  const lp = useLocalePath();
  const [params] = useSearchParams();
  useDocumentMeta({ title: `${t.signIn.title} — PHOTOGRAPHER SET`, noindex: true });
  return (
    <section className="gutter min-h-[70svh] pb-24 pt-32">
      <AccountGate>{() => <Navigate to={lp(safeNext(params.get('next')))} replace />}</AccountGate>
    </section>
  );
}
