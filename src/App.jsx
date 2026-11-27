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
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import CinematicIntro from './components/CinematicIntro';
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
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: Activity },
  { id: 'evidence', label: 'Evidence Room', shortLabel: 'Evidence', icon: FolderSearch },
  { id: 'suspects', label: 'Personnel', shortLabel: 'Personnel', icon: Users },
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
      <div className={`${deviceClass} theme-dark`}>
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
  const activeLabel = TABS.find((t) => t.id === activeTab)?.label;
  const countFor = (id) =>
    id === 'evidence'
      ? `${inspectedIds.length}/${EVIDENCE_ITEMS.length}`
      : id === 'report'
      ? `${Object.keys(findings).length}/${EVIDENCE_ITEMS.length}`
      : null;

  const openTab = (id) => {
    soundEngine.playClick();
    navigateToTab(id);
  };

  const tools = [
    {
      label: muted ? 'Sound off' : 'Sound on',
      icon: muted ? VolumeX : Volume2,
      run: () => handleToggleMute(),
    },
    { label: 'Guide', icon: HelpCircle, run: () => setHelpOpen(true) },
    { label: 'Replay intro', icon: RotateCcw, run: () => setIntroDone(false) },
    { label: 'Organizer', icon: KeyRound, run: () => setOrganizerOpen(true) },
  ];

  const toolButtons = (compact) =>
    tools.map(({ label, icon: Icon, run }) => (
      <button
        key={label}
        type="button"
        onClick={() => {
          soundEngine.playClick();
          run();
        }}
        aria-label={label}
        title={label}
        className={compact ? 'btn btn-quiet' : 'nav-row'}
      >
        <Icon />
        {!compact && <span>{label}</span>}
      </button>
    ));

  const deviceControl = (
    <DeviceModeControl
      preference={devicePreference}
      activeMode={deviceMode}
      onChange={setDevicePreference}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
    />
  );

  const brand = (
    <div>
      <h1 className="text-[15px] font-semibold leading-tight">The Unknown Files</h1>
      <p className="font-mono text-xs text-ink-3">Case {CASE_META.caseId}</p>
    </div>
  );

  return (
    <div className={`${deviceClass} min-h-screen bg-canvas text-ink`}>
      <div className="flex min-h-screen">
        {!isMobileLayout && (
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-sheet p-4 md:flex">
            {brand}
            <nav aria-label="Case sections" className="space-y-1">
              {TABS.map((tab, idx) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => openTab(tab.id)}
                    aria-current={activeTab === tab.id ? 'page' : undefined}
                    className="nav-row"
                  >
                    <Icon />
                    <span className="flex-1">{tab.label}</span>
                    {countFor(tab.id) && (
                      <span className="font-mono text-xs text-ink-3">{countFor(tab.id)}</span>
                    )}
                    <kbd>{idx + 1}</kbd>
                  </button>
                );
              })}
            </nav>
            <div className="mt-auto space-y-3">
              <div className="space-y-1">{toolButtons(false)}</div>
              <div className="border-t border-line pt-3">{deviceControl}</div>
            </div>
          </aside>
        )}

        <div className="min-w-0 flex-1 pb-24 md:pb-8">
          <header
            className={`flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sheet px-4 py-2 ${
              isMobileLayout ? '' : 'md:hidden'
            }`}
          >
            {brand}
            <div className="flex flex-wrap items-center gap-1">{toolButtons(true)}</div>
            <div className="w-full">{deviceControl}</div>
          </header>

          <main className="tv-text tv-container tv-overscan-pad mx-auto max-w-6xl px-4 py-4 md:px-8">
            <div className="mb-4 flex min-h-8 flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={
                  activeTab !== 'overview'
                    ? handleGoBack
                    : () => {
                        soundEngine.playClick();
                        setIntroDone(false);
                      }
                }
                className="btn btn-quiet -ml-3"
              >
                <ArrowLeft />
                <span>
                  {activeTab !== 'overview' ? `Back to ${previousTabLabel}` : 'Back to intro'}
                </span>
              </button>
              <p className="text-[13px] text-ink-3">
                {CASE_META.caseId} / {activeLabel}
                {evaluationResult ? ' · Report sent' : ''}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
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
        </div>
      </div>

      <nav
        aria-label="Case sections (mobile)"
        className={`safe-bottom-pad fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-sheet ${
          isMobileLayout ? '' : 'md:hidden'
        }`}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => openTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 text-xs cursor-pointer ${
                isActive ? 'bg-selected font-semibold text-ink' : 'text-ink-3'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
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
