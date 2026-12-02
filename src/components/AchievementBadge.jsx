import { Lock } from 'lucide-react';

export default function AchievementBadge({ id, unlocked = false, size = 'md', isUltimate = false }) {
  const dims = size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const strokePrimary = unlocked
    ? isUltimate
      ? '#6dffbb'
      : '#2ee6a0'
    : '#53626d';
  const strokeSecondary = unlocked ? '#dbe7e1' : '#3a464e';
  const fillBg = unlocked
    ? isUltimate
      ? 'rgba(46, 230, 160, 0.16)'
      : 'rgba(46, 230, 160, 0.09)'
    : 'rgba(11, 20, 18, 0.65)';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded border ${dims} ${
        unlocked
          ? isUltimate
            ? 'border-accent/80 bg-[#07261b] shadow-[0_0_20px_rgba(46,230,160,0.28)]'
            : 'border-accent/55 bg-[#061c14]'
          : 'border-line bg-sunken opacity-65'
      }`}
    >
      <svg viewBox="0 0 64 64" className="h-4/5 w-4/5" aria-hidden="true">
        {/* Outer military/classified octagon crest */}
        <polygon
          points="20,5 44,5 59,20 59,44 44,59 20,59 5,44 5,20"
          fill={fillBg}
          stroke={strokePrimary}
          strokeWidth="2"
        />
        <polygon
          points="22,10 42,10 54,22 54,42 42,54 22,54 10,42 10,22"
          fill="none"
          stroke={strokeSecondary}
          strokeWidth="1"
          strokeDasharray={unlocked ? undefined : '3 3'}
        />

        {(id === 'E-01' || id === 'B-01') && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <circle cx="32" cy="32" r="11" />
            <line x1="16" y1="32" x2="25" y2="32" stroke={strokeSecondary} />
            <line x1="39" y1="32" x2="48" y2="32" stroke={strokeSecondary} />
            <circle cx="32" cy="32" r="3" fill={strokePrimary} />
          </g>
        )}

        {(id === 'E-04' || id === 'B-02') && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <polyline points="15,34 23,34 27,21 33,43 38,26 42,34 49,34" />
            <rect x="17" y="17" width="30" height="30" rx="2" stroke={strokeSecondary} strokeWidth="1.2" />
          </g>
        )}

        {(id === 'DOOMSDAY' || id === 'B-03') && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <circle cx="32" cy="32" r="14" strokeDasharray="5 3" />
            <polygon points="32,17 44,39 20,39" stroke={strokeSecondary} />
            <circle cx="32" cy="33" r="3.5" fill={unlocked ? '#ff6b6b' : strokePrimary} stroke="none" />
          </g>
        )}

        {id === 'E-02' && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <rect x="19" y="20" width="16" height="20" rx="2" stroke={strokeSecondary} />
            <rect x="29" y="24" width="16" height="20" rx="2" />
            <line x1="33" y1="31" x2="41" y2="31" stroke={strokeSecondary} />
          </g>
        )}

        {id === 'E-03' && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <circle cx="32" cy="25" r="6" />
            <path d="M21 44 C21 35 43 35 43 44" />
            <line x1="20" y1="20" x2="44" y2="44" stroke="#ff6b6b" strokeWidth="2" />
          </g>
        )}

        {id === 'E-05' && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <path d="M20 42 L44 22" />
            <polyline points="35,22 44,22 44,31" />
            <circle cx="20" cy="42" r="3.5" fill={strokePrimary} />
            <path d="M24 23 A14 14 0 0 1 41 40" stroke={strokeSecondary} strokeDasharray="3 2" />
          </g>
        )}

        {id === 'E-06' && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <path d="M32 16 L44 21 V32 C44 40 32 47 32 47 C32 47 20 40 20 32 V21 Z" />
            <line x1="25" y1="25" x2="39" y2="39" stroke="#ff6b6b" strokeWidth="2" />
          </g>
        )}

        {id === 'E-07' && (
          <g stroke={strokePrimary} strokeWidth="2" fill="none">
            <polygon points="32,14 48,32 32,50 16,32" stroke={strokeSecondary} />
            <circle cx="32" cy="32" r="7" />
            <circle cx="32" cy="32" r="2.5" fill={strokePrimary} />
          </g>
        )}
      </svg>

      {!unlocked && (
        <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full border border-line-strong bg-sheet text-ink-3">
          <Lock className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
}
