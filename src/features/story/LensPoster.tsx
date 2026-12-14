/**
 * Static SVG lens — immediate poster before WebGL loads, and the fallback when WebGL is
 * unavailable. Authored vector illustration of the same lens (no external asset).
 */
export function LensPoster({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lp-glass" cx="42%" cy="38%" r="62%">
          <stop offset="0" stopColor="#3b3f4a" />
          <stop offset="0.35" stopColor="#14161c" />
          <stop offset="0.7" stopColor="#09090b" />
          <stop offset="1" stopColor="#1c0b0e" />
        </radialGradient>
        <radialGradient id="lp-coat" cx="66%" cy="70%" r="40%">
          <stop offset="0" stopColor="#b61f2c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#b61f2c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lp-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3a3f" />
          <stop offset="0.5" stopColor="#101012" />
          <stop offset="1" stopColor="#2a2a2e" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill="url(#lp-rim)" />
      <circle cx="200" cy="200" r="178" fill="#0d0d10" stroke="#2b2b30" />
      <circle cx="200" cy="200" r="150" fill="url(#lp-glass)" />
      <circle cx="200" cy="200" r="150" fill="url(#lp-coat)" />
      <circle cx="200" cy="200" r="104" fill="none" stroke="#efede8" strokeOpacity="0.06" strokeWidth="2" />
      <circle cx="200" cy="200" r="62" fill="none" stroke="#efede8" strokeOpacity="0.05" strokeWidth="2" />
      <path d="M118 128 C150 98 196 92 232 104" stroke="#efede8" strokeOpacity="0.55" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M128 150 C146 136 160 130 176 127" stroke="#efede8" strokeOpacity="0.25" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="200" cy="200" r="186" fill="none" stroke="#b61f2c" strokeOpacity="0.8" strokeWidth="1.5" />
    </svg>
  );
}
