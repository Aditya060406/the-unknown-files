import { motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, ShieldAlert } from 'lucide-react';
import AchievementBadge from './AchievementBadge';
import { DEFAULT_PROGRESSION } from '../data/achievements';

export default function ProgressionPanel({ progression = DEFAULT_PROGRESSION, onInspectItem }) {
  const pct = Math.min(100, Math.round((progression.xp / progression.maxXp) * 100));

  return (
    <section className="panel overflow-hidden" aria-label="Investigator progression and badges">
      <div className="panel-head">
        <span className="flex items-center gap-2">
          <Award className="h-4 w-4" strokeWidth={1.5} />
          <span>Clearance &amp; 3 Team Badges (Solve any 3 of 7 mysteries)</span>
        </span>
        <span className="text-[13px] font-normal text-ink-3">
          {progression.completedCount} of {progression.totalCount} solved · {progression.completionPct}%
        </span>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {/* Investigator Rank Card + XP Bar */}
        <div className="rounded border border-line-strong bg-sunken p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-3">
                Investigator rank · Level {progression.level}
              </p>
              <h4 className="mt-1 font-display text-xl font-bold tracking-wide text-ink sm:text-2xl">
                {progression.rank}
              </h4>
            </div>

            <div className="text-left sm:text-right">
              <p className="font-mono text-lg font-bold text-accent">
                {progression.xp} <span className="text-xs font-normal text-ink-3">/ {progression.maxXp} XP</span>
              </p>
              <p className="font-mono text-[11px] text-ink-3">
                {progression.nextRank
                  ? `Next rank: ${progression.nextRank} (${progression.nextLevelXp} XP)`
                  : 'Maximum clearance reached'}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-line bg-canvas">
              <motion.div
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="h-full bg-accent"
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-3">
              <span>
                Mysteries solved: {progression.completedCount} / {progression.totalCount}
                {progression.solvedIds?.length > 0 ? ` (${progression.solvedIds.join(', ')})` : ''}
              </span>
              <span>
                Badges unlocked: {progression.completedCount} / {progression.totalCount}
              </span>
            </div>
          </div>
        </div>

        {/* Ultimate Doomsday Status Banner when 3 of 7 solved */}
        {progression.allSolved && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-accent/60 bg-[#06261b] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 text-accent" />
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  DOOMSDAY PROTOCOL: ACTIVATED
                </p>
                <p className="text-xs text-ink-2">
                  THREE SIGNALS VERIFIED. THE ARCHIVE HAS BEEN EXPOSED.
                </p>
              </div>
            </div>
            <span className="etag">300 / 300 XP</span>
          </div>
        )}

        {/* ONLY 3 Collectible Insignia Badges */}
        <div className="grid gap-3 sm:grid-cols-3">
          {progression.achievements.map((ach) => (
            <button
              key={ach.id}
              type="button"
              onClick={() => onInspectItem?.(ach.id)}
              className={`flex items-start gap-3 rounded border p-3.5 text-left transition-colors cursor-pointer ${
                ach.unlocked
                  ? ach.isUltimate
                    ? 'border-accent/65 bg-[#062118] hover:border-accent'
                    : 'border-line-strong bg-sheet hover:border-accent/65'
                  : 'border-line bg-canvas/70 opacity-80 hover:border-line-strong'
              }`}
            >
              <AchievementBadge
                id={ach.id}
                unlocked={ach.unlocked}
                isUltimate={ach.isUltimate}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="etag">BADGE {ach.tier}</span>
                  {ach.unlocked ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-ok">
                      <CheckCircle2 className="h-3 w-3" />
                      +{ach.xpReward} XP
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-3">
                      <Lock className="h-3 w-3" />
                      LOCKED
                    </span>
                  )}
                </div>

                <h5 className="mt-2 truncate font-mono text-xs font-semibold tracking-wide text-ink">
                  {ach.title}
                </h5>
                <p className="mt-1 text-xs leading-relaxed text-ink-3">{ach.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
