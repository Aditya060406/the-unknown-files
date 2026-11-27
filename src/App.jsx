import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  FileText,
  FolderSearch,
  Globe,
  HelpCircle,
  KeyRound,
  RotateCcw,
  Shield,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import CinematicIntro from './components/CinematicIntro';
import ParticleField from './components/ParticleField';
import CaseOverview from './components/CaseOverview';
import EvidenceRoom from './components/EvidenceRoom';
import SuspectProfiles from './components/SuspectProfiles';
import WebArchive from './components/WebArchive';
import InvestigationReport from './components/InvestigationReport';
import OrganizerModal from './components/OrganizerModal';
import HelpModal from './components/HelpModal';
import { CASE_META, EVIDENCE_ITEMS } from './data/caseData';
import { soundEngine } from './utils/soundEngine';

const TABS = [
  { id: 'overview', label: 'CASE OVERVIEW', icon: Activity },
  { id: 'evidence', label: 'EVIDENCE ROOM', icon: FolderSearch },
  { id: 'suspects', label: 'SUSPECT PROFILES', icon: Users },
  { id: 'archive', label: 'WEB ARCHIVE', icon: Globe },
  { id: 'report', label: 'INVESTIGATION REPORT', icon: FileText },
];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);

  const [inspectedIds, setInspectedIds] = useState([]);
  const [findings, setFindings] = useState({});
  const [preselectedEvidenceId, setPreselectedEvidenceId] = useState(null);
  const [reportTargetId, setReportTargetId] = useState(null);
  const [evaluationResult, setEvaluationResult] = useState(null);

  const [helpOpen, setHelpOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [organizerAnswerKey, setOrganizerAnswerKey] = useState(null);
  const [organizerRevealMode, setOrganizerRevealMode] = useState(false);

  const handleToggleMute = useCallback((nextMuted) => {
    const val = typeof nextMuted === 'boolean' ? nextMuted : !muted;
    setMuted(val);
    soundEngine.setMuted(val);
    if (!val) {
      soundEngine.ensureContext();
      soundEngine.startAmbient();
    }
  }, [muted]);

  const handleVolumeChange = useCallback((nextVol) => {
    setVolume(nextVol);
    soundEngine.setVolume(nextVol);
    if (nextVol > 0 && muted) {
      setMuted(false);
      soundEngine.setMuted(false);
    }
  }, [muted]);

  const handleInspectEvidence = useCallback((id) => {
    setInspectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleNavigate = useCallback((tabId, evidenceId = null) => {
    setActiveTab(tabId);
    if (tabId === 'evidence' && evidenceId) {
      setPreselectedEvidenceId(evidenceId);
    }
  }, []);

  const handleOpenReportFor = useCallback((evidenceId) => {
    setReportTargetId(evidenceId);
    setActiveTab('report');
  }, []);

  const handleSaveFinding = useCallback((finding) => {
    setFindings((prev) => ({
      ...prev,
      [finding.evidenceId]: finding,
    }));
  }, []);

  const handleDeleteFinding = useCallback((evidenceId) => {
    setFindings((prev) => {
      const next = { ...prev };
      delete next[evidenceId];
      return next;
    });
  }, []);

  const handleFinalSubmit = useCallback(async () => {
    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ findings: Object.values(findings) }),
      });
      const data = await res.json();
      if (res.ok) {
        soundEngine.playSuccess();
        setEvaluationResult(data);
      }
    } catch {
      soundEngine.playAlert();
    }
  }, [findings]);

  // Keyboard shortcut Ctrl+Shift+O for Organizer Mode
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setOrganizerOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!introDone) {
    return (
      <>
        <ParticleField intensity="high" />
        <CinematicIntro
          muted={muted}
          onToggleMute={handleToggleMute}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          onComplete={() => {
            setIntroDone(true);
            soundEngine.ensureContext();
            soundEngine.startAmbient();
          }}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#030506] text-slate-100">
      <ParticleField />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.09),transparent_55%)]" />
      <div className="scanlines pointer-events-none fixed inset-0 z-10 opacity-25" />

      {/* Persistent Multiverse Command Centre Header */}
      <header className="sticky top-0 z-30 border-b border-slate-700/60 bg-[#05080a]/90 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.7)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/50 bg-emerald-950/50 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
              <Shield className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="metallic-text font-display text-sm font-bold tracking-[0.14em] sm:text-base">
                  THE UNKNOWN FILES
                </h1>
                <span className="rounded border border-red-700/60 bg-red-950/60 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-red-300">
                  {CASE_META.caseId}
                </span>
                <span className="hidden rounded border border-emerald-700/50 bg-emerald-950/50 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-300 sm:inline-block">
                  SOVEREIGN RIFT
                </span>
              </div>
              <p className="font-mono-tech text-[10px] tracking-widest text-slate-400">
                {CASE_META.department.toUpperCase()} · {CASE_META.roundLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mission Status Pill */}
            <div className="hidden items-center gap-2 rounded-lg border border-slate-700/70 bg-black/70 px-3 py-1.5 font-mono-tech text-[11px] md:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  evaluationResult
                    ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                    : 'bg-red-500 animate-pulse shadow-[0_0_8px_#dc2626]'
                }`}
              />
              <span className="text-slate-200">
                {evaluationResult
                  ? 'RIFT CONTAINED'
                  : `BREACH ACTIVE · ${Object.keys(findings).length}/${EVIDENCE_ITEMS.length} LOGGED`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleToggleMute()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 font-mono-tech text-xs text-slate-200 hover:border-emerald-500/60 cursor-pointer"
              title="Toggle audio"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-red-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span className="hidden sm:inline">{muted ? 'MUTED' : 'AUDIO'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHelpOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 font-mono-tech text-xs text-slate-200 hover:border-emerald-500/60 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">HELP</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIntroDone(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 font-mono-tech text-xs text-slate-300 hover:border-slate-400 cursor-pointer"
              title="Replay cinematic introduction"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">INTRO</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setOrganizerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-slate-900/90 px-3 py-1.5 font-mono-tech text-xs text-slate-200 hover:border-emerald-500 cursor-pointer"
              title="Organizer Answer Key (Passkey Protected)"
            >
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">ORGANIZER</span>
            </button>
          </div>
        </div>

        {/* Navigation Subsystem Tabs */}
        <div className="border-t border-slate-800/80 bg-black/60">
          <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`relative flex shrink-0 items-center gap-2 px-4 py-3 font-mono-tech text-xs font-semibold tracking-wider transition cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.id === 'evidence' && (
                    <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {inspectedIds.length}/7
                    </span>
                  )}
                  {tab.id === 'report' && (
                    <span className="rounded border border-emerald-800/60 bg-emerald-950/60 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      {Object.keys(findings).length}/7
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute right-0 bottom-0 left-0 h-0.5 bg-gradient-to-r from-emerald-400 via-emerald-500 to-slate-300 shadow-[0_0_12px_#10b981]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-20 mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === 'overview' && (
              <CaseOverview
                onNavigate={handleNavigate}
                inspectedIds={inspectedIds}
                findings={findings}
                submittedFinal={Boolean(evaluationResult)}
              />
            )}

            {activeTab === 'evidence' && (
              <EvidenceRoom
                inspectedIds={inspectedIds}
                findings={findings}
                onInspect={handleInspectEvidence}
                initialSelectedId={preselectedEvidenceId}
                onClearInitialSelected={() => setPreselectedEvidenceId(null)}
                onOpenReportFor={handleOpenReportFor}
              />
            )}

            {activeTab === 'suspects' && <SuspectProfiles />}

            {activeTab === 'archive' && <WebArchive />}

            {activeTab === 'report' && (
              <InvestigationReport
                findings={findings}
                onSaveFinding={handleSaveFinding}
                onDeleteFinding={handleDeleteFinding}
                preselectedId={reportTargetId}
                onClearPreselected={() => setReportTargetId(null)}
                evaluationResult={evaluationResult}
                onFinalSubmit={handleFinalSubmit}
                onResetReport={() => setEvaluationResult(null)}
                organizerRevealMode={organizerRevealMode}
                organizerAnswerKey={organizerAnswerKey}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <HelpModal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        onReplayIntro={() => setIntroDone(false)}
      />

      <OrganizerModal
        isOpen={organizerOpen}
        onClose={() => setOrganizerOpen(false)}
        answerKey={organizerAnswerKey}
        onUnlockSuccess={(key) => setOrganizerAnswerKey(key)}
        revealMode={organizerRevealMode}
        onToggleRevealMode={setOrganizerRevealMode}
      />
    </div>
  );
}
