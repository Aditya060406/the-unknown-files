import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, X } from 'lucide-react';
import AchievementBadge from './AchievementBadge';

export default function RewardOverlay({
  rewardToast,
  onDismissToast,
  doomsdayModalOpen,
  completionNotice,
  progression,
}) {
  useEffect(() => {
    if (!rewardToast) return;
    const timer = setTimeout(() => {
      onDismissToast?.();
    }, 5200);
    return () => clearTimeout(timer);
  }, [rewardToast, onDismissToast]);

  return (
    <>
      {/* Per-Evidence Cinematic Verification Toast */}
      <AnimatePresence>
        {rewardToast && !doomsdayModalOpen && (
          <motion.div
            key={rewardToast.key}
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            role="status"
            aria-live="polite"
            className="fixed top-4 right-4 z-50 w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-lg border border-accent/70 bg-[#060c0b]/95 shadow-[0_18px_48px_rgba(0,0,0,0.75)] backdrop-blur-md"
          >
            {/* Subtle brief crimson-to-emerald top alert stripe */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45 }}
              className="h-1 w-full origin-left bg-gradient-to-r from-[#ff6b6b] via-[#2ee6a0] to-[#2ee6a0]"
            />

            <div className="flex items-start gap-3.5 p-4">
              <AchievementBadge
                id={rewardToast.achievement.id}
                unlocked
                size="md"
                isUltimate={rewardToast.achievement.isUltimate}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    EVIDENCE VERIFIED
                  </span>
                  <button
                    type="button"
                    onClick={onDismissToast}
                    aria-label="Close reward notification"
                    className="rounded p-1 text-ink-3 hover:text-ink cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-2">
                  INVESTIGATION SUCCESSFUL · +{rewardToast.xpGained} XP
                </p>

                {rewardToast.notices?.map((notice) => (
                  <p key={notice} className="mt-1 text-sm text-ink">{notice}</p>
                ))}

                <p className="mt-1.5 font-display text-sm font-bold tracking-wide text-ink">
                  ACHIEVEMENT UNLOCKED: {rewardToast.achievement.title}
                </p>

                <p className="mt-1 font-mono text-xs text-[#7df0c0]">
                  RANK PROMOTED: {rewardToast.rankTitle} (LEVEL {rewardToast.level})
                </p>

                {/* Short animated XP progress fill */}
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                  <motion.div
                    initial={{ width: `${Math.max(0, rewardToast.pct - 14)}%` }}
                    animate={{ width: `${rewardToast.pct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full bg-accent"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Round completion screen */}
      <AnimatePresence>
        {doomsdayModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.35 }}
              role="dialog"
              aria-modal="true"
              aria-label="Round 1 completed"
              className="relative w-full max-w-xl overflow-hidden rounded-xl border border-accent/70 bg-[#060c0b] p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.85)] sm:p-8"
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {Array.from({ length: 28 }, (_, index) => (
                  <motion.span
                    key={index}
                    className="absolute top-0 z-10 h-3 w-1.5 rounded-sm"
                    style={{
                      left: `${(index * 37) % 100}%`,
                      backgroundColor: ['#2ee6a0', '#ff6b6b', '#f4c95d', '#70b7ff'][index % 4],
                    }}
                    animate={{
                      y: [-12, 480],
                      x: [0, index % 2 ? 24 : -24],
                      rotate: [0, 360],
                      opacity: [1, 1, 0],
                    }}
                    transition={{
                      duration: 2.4 + (index % 5) * 0.35,
                      delay: (index % 7) * 0.16,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                ))}
              </div>
              <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25"
                style={{ backgroundImage: "url('/assets/sovereign-silhouette.jpg')" }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-[#060c0b]/85 to-[#060c0b]" />

              <div className="relative z-20 flex flex-col items-center">
                <div className="inline-flex items-center gap-2 rounded border border-[#ff6b6b]/55 bg-[#3c0000]/55 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ffa3a3]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>FINAL CLEARANCE ACHIEVED</span>
                </div>

                <div className="mt-5">
                  <AchievementBadge id="B-03" unlocked size="lg" isUltimate />
                </div>

                <h2 className="mt-5 font-display text-2xl font-bold tracking-wider text-ink sm:text-3xl">
                  Round 1 Completed!
                </h2>

                <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                  THREE DISTINCT FINDINGS VERIFIED
                </p>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-2">
                  Excellent work. Your team has verified all three findings and completed the investigation.
                </p>
                {completionNotice && <p className="mt-2 text-sm text-accent">{completionNotice}</p>}

                <div className="mt-6 grid w-full grid-cols-3 gap-2 rounded border border-line-strong bg-black/60 p-3 font-mono text-xs">
                  <div>
                    <span className="block text-[10px] text-ink-3">LEVEL</span>
                    <span className="font-bold text-ink">{progression.level}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-ink-3">RANK</span>
                    <span className="font-bold text-accent">{progression.rank}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-ink-3">TOTAL XP</span>
                    <span className="font-bold text-ink">
                      {progression.xp} / {progression.maxXp}
                    </span>
                  </div>
                </div>

                <a
                  href="https://webquest-round2.vercel.app/"
                  className="btn btn-primary mt-6 !min-h-11 !px-6"
                >
                  Go to Round 2
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
