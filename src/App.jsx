import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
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
import DeviceModeControl from './components/DeviceModeControl';
import { CASE_META, EVIDENCE_ITEMS } from './data/caseData';
import { soundEngine } from './utils/soundEngine';
import { moveFocusSpatially, useDeviceMode } from './utils/useDeviceMode';

const TABS = [
  { id: 'overview', label: 'Overview', shortLabel: 'Case', icon: Activity },
  { id: 'evidence', label: 'Evidence Room', shortLabel: 'Evidence', icon: FolderSearch },
  { id: 'suspects', label: 'Personnel', shortLabel: 'Roster', icon: Users },
  { id: 'archive', label: 'Web Archive', shortLabel: 'Archive', icon: Globe },
  { id: 'report', label: 'Report', shortLabel: 'Report', icon: FileText },
];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [hasEnteredDashboard, setHasEnteredDashboard] = useState(false);
  const [tabHistory, setTabHistory] = useState(['overview']);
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

  const {
    preference: devicePreference,
    activeMode: deviceMode,
    setDevicePreference,
    isFullscreen,
    toggleFullscreen,
  } = useDeviceMode();

  const activeTab = tabHistory[tabHistory.length - 1] || 'overview';

  const navigateToTab = useCallback((tabId) => {
    setTabHistory((prev) => {
      if (prev[prev.length - 1] === tabId) return prev;
      return [...prev.slice(-14), tabId];
    });
  }, []);

  const handleGoBack = useCallback(() => {
    soundEngine.playClick();
    setTabHistory((prev) => {
      if (prev.length > 1) return prev.slice(0, -1);
      if (prev[0] !== 'overview') return ['overview'];
      return prev;
    });
  }, []);

  const handleToggleMute = useCallback(
    (nextMuted) => {
      const val = typeof nextMuted === 'boolean' ? nextMuted : !muted;
      setMuted(val);
      soundEngine.setMuted(val);
      if (!val) {
        soundEngine.ensureContext();
        soundEngine.startAmbient();
      }
    },
    [muted]
  );

  const handleVolumeChange = useCallback(
    (nextVol) => {
      setVolume(nextVol);
      soundEngine.setVolume(nextVol);
      if (nextVol > 0 && muted) {
        setMuted(false);
        soundEngine.setMuted(false);
      }
    },
    [muted]
  );

  const handleInspectEvidence = useCallback((id) => {
    setInspectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleNavigate = useCallback(
    (tabId, evidenceId = null) => {
      navigateToTab(tabId);
      if (tabId === 'evidence' && evidenceId) {
        setPreselectedEvidenceId(evidenceId);
      }
    },
    [navigateToTab]
  );

  const handleOpenReportFor = useCallback(
    (evidenceId) => {
      setReportTargetId(evidenceId);
      navigateToTab('report');
    },
    [navigateToTab]
  );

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

  // Global keyboard & TV remote D-pad navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setOrganizerOpen(true);
        return;
      }

      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        if (helpOpen) setHelpOpen(false);
        else if (organizerOpen) setOrganizerOpen(false);
        return;
      }

      if (isTyping) return;

      // Number keys 1-5 switch main tabs quickly on PC/TV keyboards
      if (introDone && !helpOpen && !organizerOpen) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= TABS.length) {
          e.preventDefault();
          soundEngine.playClick();
          navigateToTab(TABS[num - 1].id);
          return;
        }
      }

      // TV mode spatial arrow-key navigation
      if (
        deviceMode === 'tv' &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault();
        moveFocusSpatially(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deviceMode, helpOpen, organizerOpen, introDone, navigateToTab]);

  const deviceClass =
    deviceMode === 'tv'
      ? 'device-tv'
      : deviceMode === 'mobile'
      ? 'device-mobile'
      : 'device-desktop';

  if (!introDone) {
    return (
      <div className={deviceClass}>
        <ParticleField intensity="high" />
        <CinematicIntro
          muted={muted}
          onToggleMute={handleToggleMute}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          canReturnToDashboard={hasEnteredDashboard}
          onReturnToDashboard={() => setIntroDone(true)}
          deviceMode={deviceMode}
          devicePreference={devicePreference}
          onDevicePreferenceChange={setDevicePreference}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onComplete={() => {
            setIntroDone(true);
            setHasEnteredDashboard(true);
            soundEngine.ensureContext();
            soundEngine.startAmbient();
          }}
        />
      </div>
    );
  }

  const previousTabLabel =
    tabHistory.length > 1
      ? TABS.find((t) => t.id === tabHistory[tabHistory.length - 2])?.label || 'Overview'
      : 'Overview';

  const isMobileLayout = deviceMode === 'mobile';

  return (
    <div
      className={`${deviceClass} relative min-h-screen bg-[#07080a] text-slate-100 ${
        isMobileLayout ? 'pb-20' : 'pb-20 sm:pb-6'
      }`}
    >
      <ParticleField />
      <div className="scanlines pointer-events-none fixed inset-0 z-10 opacity-15" />

      {/* Clean Adaptive Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#090b0f]/95 backdrop-blur-md">
        <div className="tv-container mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-[#11151c]">
              <Shield className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-sm font-bold tracking-[0.08em] text-slate-100 sm:text-base">
                  THE UNKNOWN FILES
                </h1>
                <span className="rounded border border-red-800/60 bg-red-950/50 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-red-300">
                  {CASE_META.caseId}
                </span>
              </div>
              <p className="hidden font-mono-tech text-[10px] tracking-wider text-slate-400 sm:block">
                {CASE_META.department} · {CASE_META.roundLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Device Adaptor Switcher */}
            <DeviceModeControl
              preference={devicePreference}
              activeMode={deviceMode}
              onChange={setDevicePreference}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              compact
            />

            <div className="hidden items-center gap-2 rounded-md border border-slate-800 bg-[#0d1016] px-3 py-1.5 font-mono-tech text-[11px] xl:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  evaluationResult ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'
                }`}
              />
              <span className="text-slate-300">
                {evaluationResult
                  ? 'Case Closed'
                  : `${Object.keys(findings).length}/${EVIDENCE_ITEMS.length} Logged`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleToggleMute()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#101319] px-2.5 py-1.5 font-mono-tech text-xs text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
              title="Toggle audio"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-red-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span className="hidden md:inline">{muted ? 'Muted' : 'Audio'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setHelpOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#101319] px-2.5 py-1.5 font-mono-tech text-xs text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
              title="Investigation & Device Guide"
            >
              <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden md:inline">Guide</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIntroDone(false);
              }}
              className="hidden items-center gap-1.5 rounded-md border border-slate-800 bg-[#101319] px-2.5 py-1.5 font-mono-tech text-xs text-slate-300 hover:border-slate-600 hover:text-white sm:inline-flex cursor-pointer"
              title="Replay opening briefing"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Briefing</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setOrganizerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#12161e] px-2.5 py-1.5 font-mono-tech text-xs text-slate-200 hover:border-emerald-500/60 cursor-pointer"
              title="Organizer Answer Key"
            >
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden md:inline">Organizer</span>
            </button>
          </div>
        </div>

        {/* Desktop / Laptop / TV Top Navigation Tabs */}
        {!isMobileLayout && (
          <div className="hidden border-t border-slate-800/70 bg-[#07090d] sm:block">
            <div className="tv-container mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6">
              {TABS.map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      navigateToTab(tab.id);
                    }}
                    className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-xs font-medium tracking-wide transition cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    />
                    <span>{tab.label}</span>
                    {deviceMode === 'tv' && (
                      <span className="rounded border border-slate-800 px-1 font-mono-tech text-[9px] text-slate-500">
                        {idx + 1}
                      </span>
                    )}
                    {tab.id === 'evidence' && (
                      <span className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-300">
                        {inspectedIds.length}/7
                      </span>
                    )}
                    {tab.id === 'report' && (
                      <span className="rounded bg-emerald-950/70 px-1.5 py-0.5 font-mono-tech text-[10px] text-emerald-300">
                        {Object.keys(findings).length}/7
                      </span>
                    )}
                    {isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute right-0 bottom-0 left-0 h-0.5 bg-emerald-500"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="tv-container tv-overscan-pad relative z-20 mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Universal Page Back & Breadcrumb Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {activeTab !== 'overview' ? (
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-2 rounded-md border border-slate-800 bg-[#0d1015] px-3 py-1.5 font-mono-tech text-xs text-slate-300 transition hover:border-slate-600 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-emerald-400" />
              <span>Back to {previousTabLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIntroDone(false);
              }}
              className="inline-flex items-center gap-2 rounded-md border border-slate-800/80 bg-[#0d1015] px-3 py-1.5 font-mono-tech text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Briefing Intro</span>
            </button>
          )}

          <div className="flex items-center gap-3 font-mono-tech text-[11px] text-slate-500">
            <span>
              Mode: <strong className="uppercase text-slate-300">{deviceMode}</strong>
            </span>
            <span>·</span>
            <span>
              Case UF-047 / {TABS.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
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

            {activeTab === 'suspects' && (
              <SuspectProfiles isMobile={isMobileLayout} />
            )}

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
                onBackToOverview={() => navigateToTab('overview')}
                organizerRevealMode={organizerRevealMode}
                organizerAnswerKey={organizerAnswerKey}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Sticky Thumb-Friendly Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className={`safe-bottom-pad fixed right-0 bottom-0 left-0 z-30 border-t border-slate-800 bg-[#090b0f]/95 backdrop-blur-lg ${
          isMobileLayout ? 'grid grid-cols-5' : 'grid grid-cols-5 sm:hidden'
        }`}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                navigateToTab(tab.id);
              }}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium cursor-pointer ${
                isActive ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <HelpModal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        onReplayIntro={() => setIntroDone(false)}
        deviceMode={deviceMode}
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
