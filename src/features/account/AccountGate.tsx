/**
 * Renders children only for a signed-in account; otherwise an inline sign-in (email OTP or
 * passkey). Identity = account + one-time code / WebAuthn. Never a face, never a selfie.
 */
import { useState, type FormEvent, type ReactNode } from 'react';
import { browserSupportsWebAuthn, startAuthentication, startRegistration } from '@simplewebauthn/browser';
import { api, ApiFailure } from '../../shared/api/client.ts';
import { usePrivateCopy } from './privateCopy.ts';
import { useSession, type Me } from './useSession.ts';

export function AccountGate({ children, staffOnly = false }: { children: (user: Me, refresh: () => Promise<void>) => ReactNode; staffOnly?: boolean }) {
  const { state, refresh } = useSession();
  const t = usePrivateCopy();
  if (state.status === 'loading') return <p className="text-ash" role="status">{t.common.loading}</p>;
  if (state.status === 'offline') {
    return (
      <div className="max-w-xl">
        <p className="gap-label">{t.common.offline}</p>
        <p className="mt-3 text-[14px] text-ash">npm run db:local · npm run db:setup · npm run dev:server</p>
      </div>
    );
  }
  if (state.status === 'anon') return <SignInForm onDone={refresh} />;
  if (staffOnly && !state.user.isStaff) {
    return (
      <div className="grid gap-6">
        <AccountBar user={state.user} refresh={refresh} />
        <p className="gap-label">{t.common.staffOnly}</p>
      </div>
    );
  }
  return <>{children(state.user, refresh)}</>;
}

export function SignInForm({ onDone }: { onDone: () => Promise<void> | void }) {
  const t = usePrivateCopy().signIn;
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const webauthn = typeof window !== 'undefined' && browserSupportsWebAuthn();

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setErr('');
    try { await fn(); } catch (e) { if ((e as Error).name !== 'NotAllowedError') setErr(e instanceof ApiFailure ? e.message : t.passkeyNote); }
    finally { setBusy(false); }
  };

  const sendCode = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await api('/api/auth/otp/request', { json: { email } });
      setStep('code'); setMsg(t.sent);
    });
  };
  const verify = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await api('/api/auth/otp/verify', { json: { email, code } });
      await onDone();
    });
  };
  const passkey = () => run(async () => {
    const optionsJSON = await api<Parameters<typeof startAuthentication>[0]['optionsJSON']>('/api/auth/passkey/login/options', { json: {} });
    const response = await startAuthentication({ optionsJSON });
    await api('/api/auth/passkey/login/verify', { json: { response } });
    await onDone();
  });

  return (
    <div className="max-w-md">
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 className="headline mt-3 text-[clamp(1.8rem,4vw,2.6rem)]">{t.title}</h2>
      <p className="mt-3 text-ash">{t.lead}</p>
      {step === 'email' ? (
        <form className="mt-8 grid gap-3" onSubmit={sendCode}>
          <label className="grid gap-2 text-[14px]">
            {t.email}
            <input className="field" type="email" name="email" autoComplete="email webauthn" required maxLength={254}
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button className="btn btn-primary" disabled={busy}>{t.sendCode}</button>
        </form>
      ) : (
        <form className="mt-8 grid gap-3" onSubmit={verify}>
          <p className="text-[14px] text-ash" role="status">{msg}</p>
          <label className="grid gap-2 text-[14px]">
            {t.code}
            <input className="field tracking-[0.4em]" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" required
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus />
          </label>
          <button className="btn btn-primary" disabled={busy || code.length !== 6}>{t.verify}</button>
          <button type="button" className="text-left text-[14px] text-ash underline" onClick={() => { setStep('email'); setCode(''); }}>{t.resend}</button>
          {import.meta.env.DEV && <p className="gap-label mt-2">{t.devMail}</p>}
        </form>
      )}
      {webauthn && (
        <div className="mt-8 border-t border-line pt-6">
          <button type="button" className="btn btn-ghost w-full" onClick={passkey} disabled={busy}>{t.passkey}</button>
          <p className="mt-3 text-[13px] text-ash">{t.passkeyNote}</p>
        </div>
      )}
      <p className="mt-4 min-h-[1.4em] text-[14px] text-ruby-bright" role="alert">{err}</p>
    </div>
  );
}

export function AccountBar({ user, refresh }: { user: Me; refresh: () => Promise<void> }) {
  const t = usePrivateCopy().signIn;
  const [note, setNote] = useState('');
  const webauthn = typeof window !== 'undefined' && browserSupportsWebAuthn();
  const addPasskey = async () => {
    try {
      const optionsJSON = await api<Parameters<typeof startRegistration>[0]['optionsJSON']>('/api/auth/passkey/register/options', { json: {} });
      const response = await startRegistration({ optionsJSON });
      await api('/api/auth/passkey/register/verify', { json: { response } });
      setNote(t.passkeyAdded);
      await refresh();
    } catch (e) {
      if ((e as Error).name !== 'NotAllowedError') setNote(e instanceof ApiFailure ? e.message : t.passkeyNote);
    }
  };
  const logout = async () => { await api('/api/auth/logout', { json: {} }).catch(() => {}); await refresh(); };
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line pb-4 text-[13px] text-ash">
      <span>{t.signedAs} <span className="text-paper">{user.email}</span></span>
      {webauthn && user.passkeys === 0 && <button type="button" className="underline" onClick={addPasskey}>{t.addPasskey}</button>}
      <button type="button" className="underline" onClick={logout}>{t.logout}</button>
      <span role="status" className="text-paper">{note}</span>
    </div>
  );
}
