import { motion } from 'framer-motion';
import { HelpCircle, Search, ShieldAlert, X } from 'lucide-react';

export default function HelpModal({ isOpen, onClose, onReplayIntro, deviceMode = 'desktop' }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="sovereign-panel w-full max-w-xl rounded-2xl p-6"
      >
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-emerald-400" />
            <h3 className="metallic-text font-display text-lg font-bold">
              COMMAND CENTRE FIELD MANUAL // CASE UF-047
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-300">
          <div className="rounded-lg border border-slate-800 bg-black/50 p-3.5">
            <p className="font-mono-tech font-semibold text-white">
              HOW TO SOLVE ROUND 01: SPOT THE IMPOSTER
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4">
              <li>
                Inspect all seven evidence files (<span className="font-mono-tech text-red-400">E-01</span> to{' '}
                <span className="font-mono-tech text-red-400">E-07</span>) in the{' '}
                <strong>Evidence Room</strong>.
              </li>
              <li>
                Cross-reference personnel badges, dates, and terminal nodes in{' '}
                <strong>Suspect Profiles</strong>.
              </li>
              <li>
                Browse all five pages of the <strong>Web Archive</strong> (Home, About, Team, News, Contact) and inspect links and security seals.
              </li>
              <li>
                Record your verdict and explanation for each Evidence ID in the{' '}
                <strong>Investigation Report</strong> before submitting.
              </li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-amber-800/40 bg-amber-950/20 p-3.5 text-amber-200/90">
            <Search className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              No programming or hacking tools are required. Every anomaly is discoverable through careful observation and cross-referencing.
            </span>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-black/40 p-3.5 text-slate-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>
              Scoring: 10 points per correct classification + 5 points per accurate forensic explanation (105 points maximum).
            </span>
          </div>

          <div className="rounded-lg border border-slate-800 bg-black/50 p-3.5 text-slate-300">
            <p className="font-mono-tech font-semibold text-white">
              DEVICE ADAPTATION (CURRENT: {deviceMode.toUpperCase()})
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-400">
              <li>
                <strong>Mobile</strong>: Sticky bottom navigation bar, thumb-sized targets, and slide-in roster view.
              </li>
              <li>
                <strong>PC / Laptop</strong>: Keys <span className="font-mono-tech text-slate-200">1–5</span> switch sections; <span className="font-mono-tech text-slate-200">Esc</span> closes modals; <span className="font-mono-tech text-slate-200">Cmd/Ctrl+Shift+O</span> opens Organizer Mode.
              </li>
              <li>
                <strong>TV / Big Screen</strong>: Scaled 10-foot typography, fullscreen cinema toggle, and D-Pad / Arrow-Key focus navigation.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayIntro();
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 font-mono-tech text-xs text-slate-200 hover:border-slate-500 cursor-pointer"
          >
            REPLAY CINEMATIC INTRO
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-emerald-600/60 bg-emerald-950/50 px-4 py-2 font-mono-tech text-xs text-emerald-200 hover:bg-emerald-900/60 cursor-pointer"
          >
            ← Back to Case
          </button>
        </div>
      </motion.div>
    </div>
  );
}
