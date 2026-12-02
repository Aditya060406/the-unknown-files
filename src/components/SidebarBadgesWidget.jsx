import AchievementBadge from './AchievementBadge';
import { DEFAULT_PROGRESSION } from '../data/achievements';
import { soundEngine } from '../utils/soundEngine';

export default function SidebarBadgesWidget({
  progression = DEFAULT_PROGRESSION,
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
            {progression.xp} / {progression.maxXp} XP · {progression.completedCount}/3 Badges
          </p>
        </button>

        <div className="flex items-center gap-1.5">
          {progression.achievements.map((ach) => (
            <button
              key={ach.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenOverview?.();
              }}
              title={`${ach.id}: ${ach.title} (${ach.unlocked ? 'Unlocked' : 'Locked'})`}
              className={`flex h-6 px-2 items-center justify-center rounded border font-mono text-[9px] font-bold transition-colors cursor-pointer ${
                ach.unlocked
                  ? 'border-accent/70 bg-[#06261b] text-accent'
                  : 'border-line bg-canvas text-ink-3 opacity-60'
              }`}
            >
              #{ach.tier}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Investigator rank and 3 badges"
      className="rounded-lg border border-line bg-sunken/65 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
          Clearance · LVL {progression.level}
        </span>
        <span className="font-mono text-[10px] text-ink-3">
          {progression.completedCount}/{progression.totalCount} Badges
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

      {/* 3 Classified Badges (Solve any 3 of 7 mysteries) */}
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {progression.achievements.map((ach) => (
          <button
            key={ach.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenOverview?.();
            }}
            title={`${ach.id} · ${ach.title} — ${ach.unlocked ? 'Unlocked (+100 XP)' : 'Locked'}`}
            className={`group flex flex-col items-center rounded border p-1.5 transition-colors cursor-pointer ${
              ach.unlocked
                ? ach.isUltimate
                  ? 'border-[#ff6b6b]/70 bg-[#2b090c] hover:border-[#ff6b6b]'
                  : 'border-accent/60 bg-[#062118] hover:border-accent'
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
                ach.unlocked
                  ? ach.isUltimate
                    ? 'text-[#ffa3a3]'
                    : 'text-accent'
                  : 'text-ink-3'
              }`}
            >
              BADGE {ach.tier}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
