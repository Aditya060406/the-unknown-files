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
    title: 'Case Overview',
    code: '01',
    desc: 'Incident summary, investigation objectives, and current case progress.',
    icon: Activity,
    accent: 'border-slate-800 hover:border-slate-600',
  },
  {
    id: 'evidence',
    title: 'Evidence Room',
    code: '02',
    desc: 'Examine 7 recovered records, system logs, certificates, and facility stills.',
    icon: FolderSearch,
    accent: 'border-slate-800 hover:border-red-500/70',
  },
  {
    id: 'suspects',
    title: 'Personnel Roster',
    code: '03',
    desc: 'Verify staff clearances, badge issue dates, and assigned terminal nodes.',
    icon: Users,
    accent: 'border-slate-800 hover:border-emerald-500/60',
  },
  {
    id: 'archive',
    title: 'Web Archive',
    code: '04',
    desc: 'Browse the captured Helios-Vanguard website across all five public pages.',
    icon: Globe,
    accent: 'border-slate-800 hover:border-emerald-500/60',
  },
  {
    id: 'report',
    title: 'Investigation Report',
    code: '05',
    desc: 'Record each finding with your explanation and submit the final case file.',
    icon: FileText,
    accent: 'border-slate-800 hover:border-emerald-500/70',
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
      {/* Main Case Briefing */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="sovereign-panel relative overflow-hidden rounded-xl p-6 sm:p-8"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/assets/abandoned-intel-facility.jpg')" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07090b] via-[#090d0e]/92 to-[#07090b]/80" />

        <div className="relative z-10 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-red-800/70 bg-red-950/50 px-2.5 py-1 font-mono-tech text-[11px] font-medium text-red-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                {CASE_META.classification} · {CASE_META.caseId}
              </span>
              <span className="rounded border border-emerald-800/50 bg-emerald-950/40 px-2.5 py-1 font-mono-tech text-[11px] text-emerald-300">
                7 Evidence Files Recovered
              </span>
            </div>

            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
              {CASE_META.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {CASE_META.briefing}
            </p>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {CASE_META.objectives.map((obj, idx) => (
                <div
                  key={obj}
                  className="flex items-start gap-3 rounded-md border border-slate-800/90 bg-black/45 p-3 text-xs leading-relaxed text-slate-300"
                >
                  <span className="font-mono-tech text-[11px] font-semibold text-emerald-400">
                    {idx + 1}.
                  </span>
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Case Progress Box */}
          <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#080b0e]/90 p-5">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono-tech uppercase tracking-wider">Case Progress</span>
                <span className="font-mono-tech font-semibold text-emerald-400">
                  {progressPct}%
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="h-full bg-emerald-500"
                />
              </div>

              <div className="mt-5 space-y-2.5 font-mono-tech text-xs">
                <div className="flex items-center justify-between rounded border border-slate-800/80 bg-[#0d1117] px-3 py-2.5">
                  <span className="text-slate-400">Files Inspected</span>
                  <span className="font-semibold text-slate-100">
                    {inspectedCount} / {EVIDENCE_ITEMS.length}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded border border-slate-800/80 bg-[#0d1117] px-3 py-2.5">
                  <span className="text-slate-400">Findings Logged</span>
                  <span className="font-semibold text-emerald-400">
                    {submittedCount} / {EVIDENCE_ITEMS.length}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded border border-slate-800/80 bg-[#0d1117] px-3 py-2.5">
                  <span className="text-slate-400">Final Report</span>
                  <span
                    className={`font-semibold ${
                      submittedFinal ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {submittedFinal ? 'Submitted' : 'Pending'}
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
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-md border border-emerald-600/70 bg-emerald-950/60 px-4 py-2.5 font-mono-tech text-xs font-semibold tracking-wider text-emerald-100 transition hover:bg-emerald-900/70 cursor-pointer"
            >
              <FileSearch className="h-4 w-4" />
              <span>Open Evidence Room</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Investigation Workspace Cards */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Investigation Workspace
          </h3>
          <span className="font-mono-tech text-[11px] text-slate-500">
            Select a section
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {MODULE_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => {
                  soundEngine.playClick();
                  onNavigate(card.id);
                }}
                className={`intel-panel group flex flex-col justify-between rounded-lg border p-5 text-left transition duration-150 hover:-translate-y-0.5 cursor-pointer ${card.accent}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      #{card.code}
                    </span>
                    <Icon className="h-4 w-4 text-slate-400 transition group-hover:text-emerald-400" />
                  </div>
                  <h4 className="mt-3.5 font-display text-base font-semibold text-slate-100">
                    {card.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 font-mono-tech text-[11px] text-slate-400 group-hover:text-slate-100">
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Recovered Evidence Checklist */}
      <section className="intel-panel rounded-lg p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
            Evidence Checklist (E-01 – E-07)
          </h3>
          <span className="text-xs text-slate-500">
            Click any item to inspect its contents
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
                className="flex items-center justify-between rounded-md border border-slate-800 bg-[#090b0f] px-3.5 py-3 text-left transition hover:border-slate-600 hover:bg-[#10141b] cursor-pointer"
              >
                <div className="min-w-0 pr-2">
                  <span className="font-mono-tech text-xs font-semibold text-red-400">
                    {item.id}
                  </span>
                  <p className="truncate text-xs font-medium text-slate-200">
                    {item.title}
                  </p>
                </div>
                <div className="font-mono-tech text-[10px]">
                  {logged ? (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-800/60 bg-emerald-950/60 px-2 py-0.5 text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Logged
                    </span>
                  ) : inspected ? (
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                      Viewed
                    </span>
                  ) : (
                    <span className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-slate-400">
                      Unread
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
