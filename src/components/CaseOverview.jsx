import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  FileSearch,
  FileText,
  FolderSearch,
  Globe,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { CASE_META, EVIDENCE_ITEMS } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';

const MODULE_CARDS = [
  {
    id: 'overview',
    title: 'CASE OVERVIEW',
    code: 'CMD-01',
    desc: 'Command centre dossier, Sovereign breach parameters, and reality metrics.',
    icon: Activity,
    accent: 'border-slate-700/80 hover:border-slate-400',
  },
  {
    id: 'evidence',
    title: 'EVIDENCE ROOM',
    code: 'CMD-02',
    desc: 'Inspect 7 classified intelligence files, kernel logs, and visual captures.',
    icon: FolderSearch,
    accent: 'border-red-900/60 hover:border-red-500/80',
  },
  {
    id: 'suspects',
    title: 'SUSPECT PROFILES',
    code: 'CMD-03',
    desc: 'Audit holographic personnel dossiers, clearance badges, and terminal nodes.',
    icon: Users,
    accent: 'border-slate-700/80 hover:border-emerald-500/70',
  },
  {
    id: 'archive',
    title: 'WEB ARCHIVE',
    code: 'CMD-04',
    desc: 'Browse the quarantined Helios-Vanguard portal inside a containment shell.',
    icon: Globe,
    accent: 'border-emerald-900/60 hover:border-emerald-400/80',
  },
  {
    id: 'report',
    title: 'INVESTIGATION REPORT',
    code: 'CMD-05',
    desc: 'Transmit verified anomalies to seal the Sovereign rift and lock your score.',
    icon: FileText,
    accent: 'border-emerald-800/60 hover:border-emerald-400',
  },
];

export default function CaseOverview({
  onNavigate,
  inspectedIds,
  findings,
  submittedFinal,
}) {
  const inspectedCount = inspectedIds.length;
  const submittedCount = Object.keys(findings).length;
  const progressPct = Math.round(
    ((inspectedCount + submittedCount) / (EVIDENCE_ITEMS.length * 2)) * 100
  );

  return (
    <div className="space-y-8">
      {/* Futuristic Command Centre Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="sovereign-panel relative overflow-hidden rounded-2xl p-6 sm:p-8"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-28"
          style={{ backgroundImage: "url('/assets/abandoned-intel-facility.jpg')" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030506] via-[#040807]/90 to-[#030506]/75" />

        <div className="relative z-10 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded border border-red-500/50 bg-red-950/50 px-3 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-red-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{CASE_META.classification} // {CASE_META.caseId}</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-950/50 px-3 py-1 font-mono-tech text-[11px] tracking-[0.18em] text-emerald-300">
                <span>SOVEREIGN INFLUENCE DETECTED</span>
              </div>
            </div>

            <h2 className="metallic-text mt-4 font-display text-3xl font-bold tracking-wide sm:text-4xl">
              {CASE_META.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {CASE_META.briefing}
            </p>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {CASE_META.objectives.map((obj, idx) => (
                <div
                  key={obj}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-700/60 bg-black/55 p-3 text-xs text-slate-300"
                >
                  <span className="font-mono-tech font-bold text-emerald-400">
                    0{idx + 1}
                  </span>
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mission Status & Containment Telemetry Panel */}
          <div className="flex flex-col justify-between rounded-xl border border-emerald-800/50 bg-black/70 p-5 shadow-[0_0_30px_rgba(16,185,129,0.08)]">
            <div>
              <div className="flex items-center justify-between font-mono-tech text-xs text-slate-400">
                <span>MISSION STATUS</span>
                <span className="font-bold text-emerald-400">{progressPct}%</span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-red-600 via-emerald-500 to-slate-200"
                />
              </div>

              <div className="mt-5 space-y-3 font-mono-tech text-xs">
                <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/80 px-3 py-2.5">
                  <span className="text-slate-400">FILES INSPECTED</span>
                  <span className="font-bold text-white">
                    {inspectedCount} / {EVIDENCE_ITEMS.length}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/80 px-3 py-2.5">
                  <span className="text-slate-400">ANOMALIES LOGGED</span>
                  <span className="font-bold text-emerald-300">
                    {submittedCount} / {EVIDENCE_ITEMS.length}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/80 px-3 py-2.5">
                  <span className="text-slate-400">RIFT CONTAINMENT</span>
                  <span
                    className={`font-bold ${
                      submittedFinal ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {submittedFinal ? 'SEALED' : 'PENDING'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigate('evidence');
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/70 bg-emerald-950/60 px-4 py-3 font-mono-tech text-xs font-semibold tracking-[0.16em] text-white transition hover:bg-emerald-900/70 hover:shadow-[0_0_24px_rgba(16,185,129,0.25)] cursor-pointer"
            >
              <FileSearch className="h-4 w-4 text-emerald-400" />
              <span>OPEN CLASSIFIED FILES</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Investigation Modules Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-mono-tech text-xs font-semibold tracking-[0.22em] text-slate-400">
            INVESTIGATION MODULES // SELECT TERMINAL
          </h3>
          <span className="font-mono-tech text-[11px] text-slate-500">
            5 ACTIVE SUBSYSTEMS
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {MODULE_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => {
                  soundEngine.playClick();
                  onNavigate(card.id);
                }}
                className={`intel-panel group flex flex-col justify-between rounded-xl border p-5 text-left transition duration-200 hover:-translate-y-1 cursor-pointer ${card.accent}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] tracking-widest text-slate-500">
                      {card.code}
                    </span>
                    <Icon className="h-5 w-5 text-slate-300 transition group-hover:text-red-400" />
                  </div>
                  <h4 className="mt-4 font-display text-base font-semibold tracking-wide text-white">
                    {card.title}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 font-mono-tech text-[11px] text-slate-300 group-hover:text-white">
                  <span>OPEN MODULE</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Quick Evidence Checklist */}
      <section className="intel-panel rounded-xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono-tech text-xs font-semibold tracking-[0.2em] text-slate-300">
            RECOVERED EVIDENCE QUEUE (E-01 — E-07)
          </h3>
          <span className="font-mono-tech text-xs text-slate-400">
            Click any file to inspect directly
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EVIDENCE_ITEMS.map((item) => {
            const inspected = inspectedIds.includes(item.id);
            const logged = Boolean(findings[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigate('evidence', item.id);
                }}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-black/50 px-3.5 py-3 text-left transition hover:border-red-500/50 hover:bg-slate-900/70 cursor-pointer"
              >
                <div className="min-w-0 pr-2">
                  <span className="font-mono-tech text-xs font-bold text-red-400">
                    {item.id}
                  </span>
                  <p className="truncate text-xs font-medium text-slate-200">
                    {item.title}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px]">
                  {logged ? (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-950/70 px-2 py-0.5 text-emerald-400 border border-emerald-800/60">
                      <CheckCircle2 className="h-3 w-3" />
                      LOGGED
                    </span>
                  ) : inspected ? (
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                      VIEWED
                    </span>
                  ) : (
                    <span className="rounded bg-red-950/50 px-2 py-0.5 text-red-300 border border-red-900/40">
                      UNREAD
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
