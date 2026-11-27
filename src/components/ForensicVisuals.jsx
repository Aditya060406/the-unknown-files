// Bespoke Holographic Overlays & Biometric Dossier Visuals for Case UF-047

export function EvidenceHoloOverlay({ code }) {
  return (
    <svg
      viewBox="0 0 400 160"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55 mix-blend-screen"
    >
      <defs>
        <linearGradient id={`grad-${code}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#cbd5e1" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#dc2626" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Holographic corner brackets */}
      <path d="M14 34 L14 14 L34 14" stroke="#10b981" strokeWidth="1.5" fill="none" />
      <path d="M366 14 L386 14 L386 34" stroke="#10b981" strokeWidth="1.5" fill="none" />
      <path d="M14 126 L14 146 L34 146" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
      <path d="M366 146 L386 146 L386 126" stroke="#dc2626" strokeWidth="1.5" fill="none" />

      {code === 'E-01' && (
        <g stroke={`url(#grad-${code})`} fill="none">
          <circle cx="200" cy="80" r="46" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx="200" cy="80" r="28" strokeWidth="1.5" />
          <line x1="90" y1="80" x2="310" y2="80" strokeWidth="0.9" strokeDasharray="2 3" />
          <circle cx="120" cy="80" r="4" fill="#10b981" />
          <circle cx="280" cy="80" r="4" fill="#dc2626" />
        </g>
      )}

      {code === 'E-02' && (
        <g stroke={`url(#grad-${code})`} fill="none">
          <rect x="135" y="28" width="130" height="104" rx="4" strokeWidth="1.2" />
          <line x1="152" y1="54" x2="248" y2="54" strokeWidth="1.4" />
          <line x1="152" y1="74" x2="232" y2="74" strokeWidth="1" />
          <line x1="152" y1="94" x2="218" y2="94" strokeWidth="1" />
          <polygon points="200,38 208,48 192,48" stroke="#10b981" strokeWidth="1" />
        </g>
      )}

      {code === 'E-03' && (
        <g stroke={`url(#grad-${code})`} fill="none">
          <circle cx="200" cy="64" r="22" strokeWidth="1.4" />
          <path d="M162 124 C162 96 238 96 238 124" strokeWidth="1.4" />
          <circle cx="200" cy="80" r="54" strokeDasharray="6 4" strokeWidth="0.9" />
        </g>
      )}

      {code === 'E-04' && (
        <g stroke={`url(#grad-${code})`} fill="none">
          <polyline
            points="40,105 110,105 135,52 162,122 192,40 220,115 248,70 285,105 360,105"
            strokeWidth="1.6"
          />
          <line x1="40" y1="80" x2="360" y2="80" strokeWidth="0.6" strokeDasharray="3 3" />
        </g>
      )}

      {code === 'E-05' && (
        <g stroke={`url(#grad-${code})`} fill="none">
          <circle cx="115" cy="95" r="20" strokeWidth="1.2" />
          <circle cx="285" cy="52" r="24" strokeWidth="1.2" />
          <path d="M135 88 Q200 40 262 56" strokeWidth="1.6" strokeDasharray="5 3" />
          <polygon points="262,56 251,50 254,62" fill="#10b981" />
        </g>
      )}

      {code === 'E-06' && (
        <g stroke={`url(#grad-${code})`} fill="none">
          <polygon points="200,26 246,48 246,92 200,130 154,92 154,48" strokeWidth="1.4" />
          <line x1="175" y1="54" x2="225" y2="104" stroke="#dc2626" strokeWidth="1.8" />
          <circle cx="200" cy="78" r="14" strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
}

export function SuspectHoloPortrait({ id, name }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');

  // Subtle metallic & holographic silhouette framing without revealing answers
  const ringColor = id === 'P-03' ? '#34d399' : '#94a3b8';

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-600/70 bg-[#05080b] shadow-inner">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: "url('/assets/abandoned-intel-facility.jpg')" }}
      />
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
      >
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke={ringColor}
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <circle cx="32" cy="24" r="9" fill="rgba(148,163,184,0.18)" stroke="#cbd5e1" strokeWidth="1" />
        <path
          d="M16 54 C16 40 48 40 48 54"
          fill="rgba(148,163,184,0.14)"
          stroke="#cbd5e1"
          strokeWidth="1"
        />
      </svg>
      <span className="relative z-10 font-mono-tech text-xs font-bold tracking-widest text-white drop-shadow">
        {initials}
      </span>
    </div>
  );
}
