import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  FileText,
  FolderSearch,
  Globe,
  HelpCircle,
  KeyRound,
  LogOut,
  RotateCcw,
  Trash2,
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
import RewardOverlay from './components/RewardOverlay';
import SidebarBadgesWidget from './components/SidebarBadgesWidget';
import TeamRegistrationModal from './components/TeamRegistrationModal';
import CornerLogos from './components/CornerLogos';
import { CASE_META, EVIDENCE_ITEMS } from './data/caseData';
import { DEFAULT_PROGRESSION } from './data/achievements';
import { soundEngine } from './utils/soundEngine';
import { moveFocusSpatially, useDeviceMode } from './utils/useDeviceMode';

const FINDINGS_KEY = 'uf047_findings_v1';
const INSPECTED_KEY = 'uf047_inspected_v1';
const TOKEN_KEY = 'uf047_progress_token_v1';
const TEAM_SESSION_KEY = 'uf047_team_session_v1';

function readStoredJson(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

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

  const [inspectedIds, setInspectedIds] = useState(() => readStoredJson(INSPECTED_KEY, []));
  const [findings, setFindings] = useState(() => readStoredJson(FINDINGS_KEY, {}));
  const [teamSession, setTeamSession] = useState(() => readStoredJson(TEAM_SESSION_KEY, null));
  const [progressToken, setProgressToken] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [progression, setProgression] = useState(DEFAULT_PROGRESSION);
  const progressionRef = useRef(DEFAULT_PROGRESSION);
  useEffect(() => {
    progressionRef.current = progression;
  }, [progression]);

  const [rewardToast, setRewardToast] = useState(null);
  const [doomsdayModalOpen, setDoomsdayModalOpen] = useState(false);

  const clearParticipantLocalState = useCallback(() => {
    setTeamSession(null);
    setFindings({});
    setInspectedIds([]);
    setProgressToken('');
    setProgression(DEFAULT_PROGRESSION);
    progressionRef.current = DEFAULT_PROGRESSION;
    setEvaluationResult(null);
    setRewardToast(null);
    setDoomsdayModalOpen(false);
    setTabHistory(['overview']);
    try {
      localStorage.removeItem(TEAM_SESSION_KEY);
      localStorage.removeItem(FINDINGS_KEY);
      localStorage.removeItem(INSPECTED_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const [preselectedEvidenceId, setPreselectedEvidenceId] = useState(null);
  const [reportTargetId, setReportTargetId] = useState(null);
  const [evaluationResult, setEvaluationResult] = useState(null);

  const [helpOpen, setHelpOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [organizerAnswerKey, setOrganizerAnswerKey] = useState(null);
  const [organizerRevealMode, setOrganizerRevealMode] = useState(false);

  const { activeMode: deviceMode } = useDeviceMode();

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

  const syncTeamEvent = useCallback(
    async (payload) => {
      if (!teamSession?.teamToken) return null;
      try {
        const res = await fetch('/api/teams/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teamToken: teamSession.teamToken,
            progressToken,
            ...payload,
          }),
        });
        if (res.status === 401 || res.status === 404) {
          clearParticipantLocalState();
          return null;
        }
        const data = await res.json().catch(() => null);
        if (res.ok && data?.team) {
          setTeamSession((prev) => {
            if (!prev) return prev;
            const nextSession = {
              ...prev,
              team: data.team,
              member: data.member || prev.member,
            };
            try {
              localStorage.setItem(TEAM_SESSION_KEY, JSON.stringify(nextSession));
            } catch {
              // Ignore storage errors
            }
            return nextSession;
          });
          if (Array.isArray(data.team.inspectedIds)) {
            setInspectedIds((prev) => {
              const merged = Array.from(new Set([...prev, ...data.team.inspectedIds])).sort();
              if (merged.length === prev.length) return prev;
              try {
                localStorage.setItem(INSPECTED_KEY, JSON.stringify(merged));
              } catch {
                // Ignore storage errors
              }
              return merged;
            });
          }
        }
        return res.ok ? data : null;
      } catch {
        return null;
      }
    },
    [teamSession?.teamToken, progressToken, clearParticipantLocalState]
  );

  const applyServerProgression = useCallback((data) => {
    if (!data?.progression) return;
    const prevSolved = new Set(progressionRef.current?.solvedIds || []);
    const nextSolved = Array.isArray(data.progression.solvedIds)
      ? data.progression.solvedIds
      : [];

    setProgression(data.progression);
    progressionRef.current = data.progression;

    if (data.progressToken) {
      setProgressToken(data.progressToken);
      try {
        localStorage.setItem(TOKEN_KEY, data.progressToken);
      } catch {
        // Ignore storage errors
      }
    }

    let newly = Array.isArray(data.newlyUnlocked) ? data.newlyUnlocked : [];
    if (newly.length === 0) {
      const diffIds = nextSolved.filter((id) => !prevSolved.has(id));
      if (diffIds.length > 0 && Array.isArray(data.progression.achievements)) {
        newly = data.progression.achievements.filter((a) => diffIds.includes(a.id));
      }
    }

    if (newly.length > 0) {
      const latest = newly[newly.length - 1];
      const xpGained = newly.length * 100;
      const pct = Math.min(
        100,
        Math.round((data.progression.xp / data.progression.maxXp) * 100)
      );

      if (data.progression.allSolved) {
        soundEngine.playDoomsdayActivation();
        setDoomsdayModalOpen(true);
      } else {
        soundEngine.playAchievement();
        setRewardToast({
          key: `${latest.id}-${Date.now()}`,
          achievement: latest,
          xpGained,
          rankTitle: data.progression.rank,
          level: data.progression.level,
          pct,
        });
      }
    }
  }, []);

  const handleRegisteredTeam = useCallback(
    (session) => {
      const nextSession = {
        team: session.team,
        member: session.member,
        teamToken: session.teamToken,
      };
      setTeamSession(nextSession);
      try {
        localStorage.setItem(TEAM_SESSION_KEY, JSON.stringify(nextSession));
      } catch {
        // Ignore storage errors
      }
      if (Array.isArray(session.team?.inspectedIds)) {
        setInspectedIds(session.team.inspectedIds);
        try {
          localStorage.setItem(INSPECTED_KEY, JSON.stringify(session.team.inspectedIds));
        } catch {
          // Ignore storage errors
        }
      }
      if (session.progression) {
        setProgression(session.progression);
        progressionRef.current = session.progression;
      }
      if (session.progressToken) {
        setProgressToken(session.progressToken);
        try {
          localStorage.setItem(TOKEN_KEY, session.progressToken);
        } catch {
          // Ignore storage errors
        }
      }
    },
    []
  );

  const handleLogout = useCallback(() => {
    clearParticipantLocalState();
  }, [clearParticipantLocalState]);

  const handleRemoveTeam = useCallback(async () => {
    const label = teamSession?.team?.teamName || 'your team';
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Remove "${label}" and all members from the event list?`)
    ) {
      return;
    }
    if (teamSession?.teamToken) {
      await fetch('/api/teams/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamToken: teamSession.teamToken }),
      }).catch(() => {});
    }
    clearParticipantLocalState();
  }, [teamSession?.team?.teamName, teamSession?.teamToken, clearParticipantLocalState]);

  useEffect(() => {
    if (!introDone || !teamSession?.teamToken) return;
    syncTeamEvent({ eventType: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introDone, teamSession?.teamToken]);

  // Shared team progression sync: keeps Leader & all Members updated on badges, XP, and level
  useEffect(() => {
    if (!teamSession?.teamToken) return;
    let active = true;

    const pullTeamState = async () => {
      try {
        const res = await fetch(
          `/api/teams/state?teamToken=${encodeURIComponent(teamSession.teamToken)}`,
          { cache: 'no-store' }
        );
        if (!active) return;
        if (res.status === 401 || res.status === 404) {
          clearParticipantLocalState();
          return;
        }
        const data = await res.json().catch(() => null);
        if (!active || !res.ok || !data?.ok) return;
        if (data.team) {
          setTeamSession((prev) => {
            if (!prev) return prev;
            const nextSession = {
              ...prev,
              team: data.team,
              member: data.member || prev.member,
            };
            try {
              localStorage.setItem(TEAM_SESSION_KEY, JSON.stringify(nextSession));
            } catch {
              // Ignore storage errors
            }
            return nextSession;
          });
          if (Array.isArray(data.team.inspectedIds)) {
            setInspectedIds((prev) => {
              const merged = Array.from(new Set([...prev, ...data.team.inspectedIds])).sort();
              if (merged.length === prev.length) return prev;
              try {
                localStorage.setItem(INSPECTED_KEY, JSON.stringify(merged));
              } catch {
                // Ignore storage errors
              }
              return merged;
            });
          }
        }
        if (data.progression) {
          applyServerProgression({
            progression: data.progression,
            progressToken: data.progressToken,
          });
        }
      } catch {
        // Ignore transient offline errors
      }
    };

    pullTeamState();
    const timer = setInterval(pullTeamState, 3500);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [teamSession?.teamToken, applyServerProgression, clearParticipantLocalState]);

  const handleInspectEvidence = useCallback(
    (id) => {
      setInspectedIds((prev) => {
        const next = prev.includes(id) ? prev : [...prev, id];
        try {
          localStorage.setItem(INSPECTED_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      syncTeamEvent({ eventType: 'inspect', evidenceId: id });
    },
    [syncTeamEvent]
  );

  // Reconcile persisted signed progression token with the server on load (anti-tamper)
  useEffect(() => {
    let active = true;
    fetch('/api/progression', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progressToken }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.progression) return;
        setProgression(data.progression);
        if (data.progressToken) {
          setProgressToken(data.progressToken);
          try {
            localStorage.setItem(TOKEN_KEY, data.progressToken);
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Note: applyServerProgression was moved above handleRegisteredTeam; remove duplicate block here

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

  const handleSaveFinding = useCallback(
    async (finding) => {
      const nextFindings = {
        ...findings,
        [finding.evidenceId]: finding,
      };
      setFindings(nextFindings);
      try {
        localStorage.setItem(FINDINGS_KEY, JSON.stringify(nextFindings));
      } catch {
        // Ignore storage errors
      }

      if (teamSession?.teamToken) {
        const data = await syncTeamEvent({
          eventType: 'save_finding',
          findings: nextFindings,
          progressToken,
        });
        if (data?.evaluation) {
          applyServerProgression(data.evaluation);
        }
        return;
      }

      try {
        const res = await fetch('/api/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            findings: [finding],
            progressToken,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          applyServerProgression(data);
        }
      } catch {
        // Offline/network fallback preserves draft locally
      }
    },
    [findings, progressToken, applyServerProgression, teamSession?.teamToken, syncTeamEvent]
  );

  const handleDeleteFinding = useCallback(
    (evidenceId) => {
      const nextFindings = { ...findings };
      delete nextFindings[evidenceId];
      setFindings(nextFindings);
      try {
        localStorage.setItem(FINDINGS_KEY, JSON.stringify(nextFindings));
      } catch {
        // Ignore storage errors
      }
      syncTeamEvent({
        eventType: 'delete_finding',
        findings: nextFindings,
      });
    },
    [findings, syncTeamEvent]
  );

  const handleFinalSubmit = useCallback(async () => {
    if (teamSession?.teamToken) {
      const data = await syncTeamEvent({
        eventType: 'submit_final',
        findings,
        progressToken,
      });
      if (data?.evaluation) {
        soundEngine.playSuccess();
        setEvaluationResult(data.evaluation);
        applyServerProgression(data.evaluation);
        return;
      }
    }

    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          findings: Object.values(findings),
          progressToken,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        soundEngine.playSuccess();
        setEvaluationResult(data);
        applyServerProgression(data);
      }
    } catch {
      soundEngine.playAlert();
    }
  }, [findings, progressToken, applyServerProgression, teamSession?.teamToken, syncTeamEvent]);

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
        if (doomsdayModalOpen) setDoomsdayModalOpen(false);
        else if (helpOpen) setHelpOpen(false);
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
  }, [deviceMode, doomsdayModalOpen, helpOpen, organizerOpen, introDone, navigateToTab]);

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
    ...(teamSession?.teamToken
      ? [
          { label: 'Log out', icon: LogOut, run: handleLogout },
          {
            label: 'Remove team',
            icon: Trash2,
            danger: true,
            run: handleRemoveTeam,
          },
        ]
      : []),
  ];

  const toolButtons = (compact) =>
    tools.map(({ label, icon: Icon, danger, run }) => (
      <button
        key={label}
        type="button"
        onClick={() => {
          soundEngine.playClick();
          run();
        }}
        aria-label={label}
        title={label}
        className={`${compact ? 'btn btn-quiet' : 'nav-row'} ${danger ? '!text-danger' : ''}`}
      >
        <Icon />
        {!compact && <span>{label}</span>}
      </button>
    ));

  const memberDisplayName =
    teamSession?.member?.name || teamSession?.team?.leaderName || teamSession?.team?.teamName;
  const memberRoleLabel =
    teamSession?.member?.role === 'member' ? 'MEMBER' : 'LEADER';

  const brand = (
    <div>
      <h1 className="text-[15px] font-semibold leading-tight">The Unknown Files</h1>
      <p className="font-mono text-xs text-ink-3">
        Case {CASE_META.caseId} · LVL {progression.level} ({progression.xp} XP)
      </p>
      {teamSession?.team && (
        <div className="mt-1.5 space-y-0.5 font-mono text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold text-ok">
              {memberDisplayName}
            </span>
            <span className="shrink-0 rounded border border-accent/45 bg-accent/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-accent">
              {memberRoleLabel}
            </span>
          </div>
          <p className="truncate text-ink-3">
            {teamSession.team.teamName} · {teamSession.team.teamId}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className={`${deviceClass} app-shell min-h-screen bg-canvas text-ink`}>
      <div className="flex min-h-screen">
        {!isMobileLayout && (
          <aside className="app-side sticky top-0 hidden h-screen w-72 shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-sheet p-4 md:flex">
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

            <SidebarBadgesWidget
              progression={progression}
              onSelectEvidence={(id) => handleNavigate('evidence', id)}
              onOpenOverview={() => navigateToTab('overview')}
            />

            <div className="mt-auto space-y-1">{toolButtons(false)}</div>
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
          </header>
          <div className={isMobileLayout ? '' : 'md:hidden'}>
            <SidebarBadgesWidget
              compact
              progression={progression}
              onSelectEvidence={(id) => handleNavigate('evidence', id)}
              onOpenOverview={() => navigateToTab('overview')}
            />
          </div>

          <main className="tv-text tv-container tv-overscan-pad mx-auto max-w-7xl px-4 py-4 md:px-8">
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
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-[13px] text-ink-3">
                  {CASE_META.caseId} / {activeLabel}
                  {evaluationResult ? ' · Report sent' : ''}
                </p>
                <CornerLogos />
              </div>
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
                progression={progression}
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
                progression={progression}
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
        onClose={() => {
          setOrganizerOpen(false);
          setOrganizerAnswerKey(null);
          setOrganizerRevealMode(false);
        }}
        answerKey={organizerAnswerKey}
        onUnlockSuccess={(key) => setOrganizerAnswerKey(key)}
        revealMode={organizerRevealMode}
        onToggleRevealMode={setOrganizerRevealMode}
      />

      <RewardOverlay
        rewardToast={rewardToast}
        onDismissToast={() => setRewardToast(null)}
        doomsdayModalOpen={doomsdayModalOpen}
        onCloseDoomsdayModal={() => setDoomsdayModalOpen(false)}
        progression={progression}
      />

      {!teamSession?.teamToken && (
        <TeamRegistrationModal onRegistered={handleRegisteredTeam} />
      )}
    </div>
  );
}
