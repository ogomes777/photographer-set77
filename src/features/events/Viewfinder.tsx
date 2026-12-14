/**
 * Optional decorative viewfinder (skill: camera-viewfinder; docs/04-PRIVATE-GALLERY.md).
 * - getUserMedia only after an explicit click, video only, local preview mirrored by CSS.
 * - No canvas readback, no capture, no upload, no face detection / landmarks / ML.
 * - Tracks stop on close, skip, unmount, route change, pagehide, tab hidden, track ended, error,
 *   and when a permission promise resolves after the user already left (request id guard).
 * - Never required: the "continue without camera" path is always available.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCopy } from '../../shared/i18n/i18n.tsx';

type Status = 'idle' | 'requesting' | 'active' | 'denied';

export function Viewfinder({ onContinue }: { onContinue?: () => void }) {
  const t = useCopy().viewfinder;
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestId = useRef(0);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  const stop = useCallback((msg?: string, next: Status = 'idle') => {
    requestId.current++;
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus(next);
    if (msg) setMessage(msg);
  }, []);

  const open = async () => {
    stop(undefined, 'requesting');
    setMessage(t.requesting);
    const id = requestId.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      if (id !== requestId.current) { s.getTracks().forEach((tr) => tr.stop()); return; }
      streamRef.current = s;
      s.getTracks().forEach((tr) => tr.addEventListener('ended', () => { if (streamRef.current === s) stop(t.off); }));
      if (videoRef.current) { videoRef.current.srcObject = s; await videoRef.current.play().catch(() => {}); }
      if (id !== requestId.current) return;
      setStatus('active');
      setMessage(t.active);
    } catch {
      if (id === requestId.current) stop(t.denied, 'denied');
    }
  };

  useEffect(() => {
    const onHide = () => { if (streamRef.current) stop(t.off); };
    const onVis = () => { if (document.hidden) onHide(); };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
      // unmount / route change: invalidate any in-flight getUserMedia promise (not a DOM ref)
      // eslint-disable-next-line react-hooks/exhaustive-deps
      requestId.current++;
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    };
  }, [stop, t.off]);

  const active = status === 'active';
  return (
    <div className="w-full">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-line bg-charcoal" data-testid="viewfinder">
        <video ref={videoRef} muted playsInline className={`absolute inset-0 h-full w-full -scale-x-100 object-cover transition-opacity duration-500 ${active ? 'opacity-80' : 'opacity-0'}`} aria-hidden="true" />
        {/* fixed reticle — decorative, never analyses the image */}
        <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g stroke="#efede8" strokeOpacity={active ? 0.9 : 0.35} strokeWidth="1.5" fill="none">
            <path d="M40 70 V40 H70 M330 40 H360 V70 M360 230 V260 H330 M70 260 H40 V230" />
            <circle cx="200" cy="150" r="34" strokeOpacity={active ? 0.7 : 0.25} />
            <path d="M200 106 V126 M200 174 V194 M156 150 H176 M224 150 H244" />
          </g>
          <circle cx="200" cy="150" r="2.5" fill="#b61f2c" />
          {active && <rect className="vf-scan" x="40" y="40" width="320" height="2" fill="#b61f2c" opacity="0.55" />}
          <text x="44" y="284" fill="#a6a4a0" fontSize="11" letterSpacing="1.5">{active ? 'LIVE · LOCAL' : 'VISOR'}</text>
          <text x="356" y="284" fill="#a6a4a0" fontSize="11" textAnchor="end" letterSpacing="1.5">f/1.4 · 1/125</text>
        </svg>
      </div>
      <p className="mt-3 text-[13px] text-ash">{t.disclaimer}</p>
      <p className="mt-1 min-h-[1.4em] text-[13px]" role="status" aria-live="polite">{message}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {active ? (
          <button type="button" className="btn btn-ghost" onClick={() => stop(t.off)}>{t.close}</button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={open} disabled={status === 'requesting'}>{t.open}</button>
        )}
        <button type="button" className="btn btn-primary" onClick={() => { stop(); onContinue?.(); }}>{t.skip}</button>
      </div>
    </div>
  );
}
