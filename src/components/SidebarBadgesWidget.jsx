import { ShieldAlert } from 'lucide-react';
import AchievementBadge from './AchievementBadge';
import { DEFAULT_PROGRESSION } from '../data/achievements';
import { soundEngine } from '../utils/soundEngine';

export default function SidebarBadgesWidget({
  progression = DEFAULT_PROGRESSION,
  onSelectEvidence,
  onOpenOverview,
  compact = false,
}) {
  const pct = Math.min(100, Math.round((progression.xp / progression.maxXp) * 100));

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-3 border-b border-line bg-sunken/70 px-4 py-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenOverview?.();
          }}
          className="min-w-0 text-left cursor-pointer"
        >
          <p className="truncate font-mono text-[10px] uppercase tracking-wider text-ink-3">
            LVL {progression.level} · {progression.rank}
          </p>
          <p className="font-mono text-[11px] font-semibold text-accent">
            {progression.xp} / {progression.maxXp} XP
          </p>
        </button>

        <div className="flex items-center gap-1">
          {progression.achievements.map((ach) => (
            <button
              key={ach.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectEvidence?.(ach.id);
              }}
              title={`${ach.id}: ${ach.title} (${ach.unlocked ? 'Unlocked' : 'Locked'})`}
              className={`flex h-6 w-6 items-center justify-center rounded border font-mono text-[9px] font-bold transition-colors cursor-pointer ${
                ach.unlocked
                  ? 'border-accent/70 bg-[#06261b] text-accent'
                  : 'border-line bg-canvas text-ink-3 opacity-60'
              }`}
            >
              {ach.id.replace('E-0', '')}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Investigator rank and badges"
      className="rounded-lg border border-line bg-sunken/65 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
          Clearance · LVL {progression.level}
        </span>
        <span className="font-mono text-[10px] text-ink-3">
          {progression.completedCount}/{progression.totalCount}
        </span>
      </div>

      <p className="mt-1 truncate font-display text-xs font-bold uppercase tracking-wider text-ink">
        {progression.rank}
      </p>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full border border-line bg-canvas">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-ink-3">
        <span>{progression.xp} XP</span>
        <span>{progression.maxXp} MAX</span>
      </div>

      {/* 4x2 Symmetrical Classified Badge Grid (E-01..E-07 + Doomsday Master Seal) */}
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {progression.achievements.map((ach) => (
          <button
            key={ach.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSelectEvidence?.(ach.id);
            }}
            title={`${ach.id} · ${ach.title} — ${ach.unlocked ? 'Unlocked (+100 XP)' : 'Locked'}`}
            className={`group flex flex-col items-center rounded border p-1 transition-colors cursor-pointer ${
              ach.unlocked
                ? 'border-accent/60 bg-[#062118] hover:border-accent'
                : 'border-line bg-canvas/80 hover:border-line-strong'
            }`}
          >
            <AchievementBadge
              id={ach.id}
              unlocked={ach.unlocked}
              size="sm"
              isUltimate={ach.isUltimate}
            />
            <span
              className={`mt-1 font-mono text-[9px] font-semibold ${
                ach.unlocked ? 'text-accent' : 'text-ink-3'
              }`}
            >
              {ach.id}
            </span>
          </button>
        ))}

        {/* 8th Master Slot: Doomsday Protocol Seal */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenOverview?.();
          }}
          title={
            progression.allSolved
              ? 'DOOMSDAY PROTOCOL: ACTIVATED (700/700 XP)'
              : 'Solve all 7 evidence items to activate DOOMSDAY PROTOCOL'
          }
          className={`flex flex-col items-center rounded border p-1 transition-colors cursor-pointer ${
            progression.allSolved
              ? 'border-[#ff6b6b]/70 bg-[#2b090c] hover:border-[#ff6b6b]'
              : 'border-line bg-canvas/80 opacity-65 hover:border-line-strong'
          }`}
        >
          <AchievementBadge id="DOOMSDAY" unlocked={progression.allSolved} size="sm" isUltimate />
          <span
            className={`mt-1 inline-flex items-center gap-0.5 font-mono text-[9px] font-semibold ${
              progression.allSolved ? 'text-[#ffa3a3]' : 'text-ink-3'
            }`}
          >
            <ShieldAlert className="h-2.5 w-2.5" />
            <span>ALL</span>
          </span>
        </button>
      </div>
    </section>
  );
}
