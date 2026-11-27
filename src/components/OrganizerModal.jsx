import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Eye, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function OrganizerModal({
  isOpen,
  onClose,
  answerKey,
  onUnlockSuccess,
  revealMode,
  onToggleRevealMode,
}) {
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/organizer/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized) {
        soundEngine.playAlert();
        setError(data.error || 'Unauthorized passkey.');
      } else {
        soundEngine.playSuccess();
        onUnlockSuccess(data.answerKey);
      }
    } catch {
      soundEngine.playAlert();
      setError('Unable to reach server organizer endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="intel-panel max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-amber-700/50 p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-600/50 bg-amber-950/50">
              <KeyRound className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.22em] text-amber-400">
                SERVER-PROTECTED ENDPOINT // ROUND 01 JUDGING
              </p>
              <h3 className="font-display text-xl font-bold text-white">
                ORGANIZER ANSWER KEY
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!answerKey ? (
          <form onSubmit={handleUnlock} className="mt-6 max-w-md space-y-4">
            <p className="text-xs leading-relaxed text-slate-300">
              The answer key is stored exclusively on the server and omitted from participant bundles. Enter the organizer passkey to decrypt the evaluation guide.
            </p>
            <div>
              <label
                htmlFor="organizer-passkey"
                className="block font-mono-tech text-xs text-slate-400"
              >
                ORGANIZER PASSKEY
              </label>
              <input
                id="organizer-passkey"
                type="password"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Enter organizer passkey..."
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-black/80 px-3.5 py-2.5 font-mono-tech text-sm text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            {error && (
              <p className="font-mono-tech text-xs text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-500/70 bg-amber-950/60 px-5 py-2.5 font-mono-tech text-xs font-semibold tracking-wider text-amber-200 hover:bg-amber-900/60 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{loading ? 'VERIFYING...' : 'UNLOCK ANSWER KEY'}</span>
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Scoring Criteria & Reveal Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-800/40 bg-emerald-950/20 p-4">
              <div className="font-mono-tech text-xs text-slate-200">
                <div className="flex items-center gap-2 font-bold text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    SCORING: {answerKey.scoringCriteria.identificationPoints} PTS ID +{' '}
                    {answerKey.scoringCriteria.explanationPoints} PTS EXPLANATION ={' '}
                    {answerKey.maxScore} MAX
                  </span>
                </div>
                <p className="mt-1 text-slate-400">
                  Duplicate submissions overwrite existing entries rather than stacking points.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleRevealMode(!revealMode)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-mono-tech text-xs cursor-pointer ${
                  revealMode
                    ? 'border-emerald-500 bg-emerald-950/70 text-emerald-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>
                  {revealMode ? 'PARTICIPANT REVEAL: ON' : 'ENABLE PARTICIPANT REVEAL'}
                </span>
              </button>
            </div>

            {/* All 7 Answer Key Entries */}
            <div className="space-y-4">
              {answerKey.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-black/60 p-5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono-tech">
                      <span className="rounded bg-red-950/80 px-2 py-0.5 font-bold text-red-400 border border-red-800/60">
                        {item.id}
                      </span>
                      <span className="text-sm font-bold text-white">{item.title}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-950/70 px-2.5 py-0.5 font-mono-tech text-[10px] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      VERDICT: {item.expectedVerdict.toUpperCase()} (15 PTS)
                    </span>
                  </div>

                  <p className="mt-2 font-mono-tech text-[11px] text-amber-300">
                    LOCATION: {item.location}
                  </p>
                  <p className="mt-2 leading-relaxed text-slate-200">
                    <strong className="text-white">Explanation:</strong> {item.explanation}
                  </p>
                  <p className="mt-1.5 leading-relaxed text-slate-400">
                    <strong className="text-slate-300">Why Suspicious:</strong>{' '}
                    {item.whySuspicious}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
