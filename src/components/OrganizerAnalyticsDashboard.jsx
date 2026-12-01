import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  KeyRound,
  LogOut,
  Radio,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import CornerLogos from './CornerLogos';

const STATUS_BADGE = {
  Registered: 'border-line-strong bg-sunken text-ink-2',
  Active: 'border-[#38bdf8]/40 bg-[#082032] text-[#7dd3fc]',
  'In Progress': 'border-[#f59e0b]/45 bg-[#291b06] text-[#fcd34d]',
  Completed: 'border-accent/55 bg-[#06261b] text-accent',
};

function formatTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

function formatDuration(seconds) {
  if (seconds === null || seconds === undefined) return '—';
  const s = Math.max(0, Number(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m ${rem}s`;
  }
  return `${m}m ${rem}s`;
}

export default function OrganizerAnalyticsDashboard() {
  const [orgToken, setOrgToken] = useState('');
  const [passkey, setPasskey] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [snapshot, setSnapshot] = useState(null);
  const [answerKey, setAnswerKey] = useState(null);
  const [syncMode, setSyncMode] = useState('connecting'); // 'sse' | 'polling' | 'connecting'
  const [activeView, setActiveView] = useState('leaderboard'); // 'leaderboard' | 'team' | 'evidence' | 'answers'
  const [selectedTeamId, setSelectedTeamId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortMode, setSortMode] = useState('winners'); // 'winners' | 'submission_asc' | 'duration_asc'
  const [deletingId, setDeletingId] = useState(null);

  const authorized = Boolean(orgToken);

  const fetchAnalytics = useCallback(async () => {
    if (!orgToken) return null;
    const res = await fetch('/api/organizer/analytics', {
      headers: { Authorization: `Bearer ${orgToken}` },
      cache: 'no-store',
    });
    if (res.status === 401) {
      setOrgToken('');
      return null;
    }
    if (res.ok) {
      const data = await res.json();
      setSnapshot(data);
      return data;
    }
    return null;
  }, [orgToken]);

  const fetchAnswerKey = useCallback(async () => {
    if (!orgToken) return;
    const res = await fetch('/api/organizer/unlock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.authorized) setAnswerKey(data.answerKey);
    }
  }, [orgToken]);

  // Real-time SSE stream + automatic polling fallback when authorized (always asks for passkey on load/refresh)
  useEffect(() => {
    if (!orgToken) return;

    fetchAnalytics();
    fetchAnswerKey();

    let es = null;
    let pollTimer = null;

    if (typeof EventSource !== 'undefined') {
      es = new EventSource(`/api/organizer/stream?token=${encodeURIComponent(orgToken)}`);
      es.addEventListener('analytics', (ev) => {
        try {
          const parsed = JSON.parse(ev.data);
          setSnapshot(parsed);
          setSyncMode('sse');
        } catch {
          // Ignore malformed chunk
        }
      });
      es.onopen = () => setSyncMode('sse');
      es.onerror = () => setSyncMode('polling');
    } else {
      setSyncMode('polling');
    }

    // Reliable fallback poll every 4s (also catches updates during Vercel SSE reconnect)
    pollTimer = setInterval(() => {
      fetchAnalytics();
    }, 4000);

    return () => {
      if (es) es.close();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [orgToken, fetchAnalytics, fetchAnswerKey]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/organizer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized || !data.sessionToken) {
        setAuthError(data.error || 'Invalid organizer passkey.');
      } else {
        setPasskey('');
        setOrgToken(data.sessionToken);
      }
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/organizer/auth', {
      method: 'DELETE',
    }).catch(() => {});
    setOrgToken('');
    setPasskey('');
    setSnapshot(null);
    setAnswerKey(null);
  };

  const handleExportCsv = (type, teamId = '') => {
    if (!orgToken) return;
    const params = new URLSearchParams({ type, token: orgToken });
    if (teamId) params.set('teamId', teamId);
    window.open(`/api/organizer/export?${params.toString()}`, '_blank');
  };

  const handleDeleteTeam = async (teamId) => {
    if (!orgToken) return;
    if (!window.confirm(`Remove team record ${teamId} from the live event database?`)) {
      return;
    }
    setDeletingId(teamId);
    try {
      const res = await fetch(`/api/organizer/team?teamId=${encodeURIComponent(teamId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${orgToken}` },
      });
      if (res.ok) {
        if (selectedTeamId === teamId) setSelectedTeamId(null);
        await fetchAnalytics();
      }
    } finally {
      setDeletingId(null);
    }
  };

  const filteredLeaderboard = useMemo(() => {
    if (!snapshot?.leaderboard) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = snapshot.leaderboard.filter((row) => {
      if (statusFilter !== 'All' && row.status !== statusFilter) return false;
      if (!q) return true;
      return `${row.teamName} ${row.teamId} ${row.leaderName || ''} ${row.members || ''}`
        .toLowerCase()
        .includes(q);
    });

    if (sortMode === 'submission_asc') {
      return [...list]
        .sort((a, b) => {
          if (a.submittedAt && b.submittedAt) {
            const diff = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
            if (diff !== 0) return diff;
          }
          if (a.submittedAt) return -1;
          if (b.submittedAt) return 1;
          return new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime();
        })
        .map((row, idx) => ({ ...row, displayRank: idx + 1 }));
    }

    if (sortMode === 'duration_asc') {
      return [...list]
        .sort((a, b) => {
          const aHas = typeof a.durationSeconds === 'number';
          const bHas = typeof b.durationSeconds === 'number';
          if (aHas !== bHas) return aHas ? -1 : 1;
          if (aHas && bHas && a.durationSeconds !== b.durationSeconds) {
            return a.durationSeconds - b.durationSeconds;
          }
          return b.score - a.score;
        })
        .map((row, idx) => ({ ...row, displayRank: idx + 1 }));
    }

    return list.map((row) => ({ ...row, displayRank: row.rank }));
  }, [snapshot, searchQuery, statusFilter, sortMode]);

  const selectedTeam = useMemo(() => {
    if (!snapshot?.teams) return null;
    if (selectedTeamId) {
      const found = snapshot.teams.find((t) => t.teamId === selectedTeamId);
      if (found) return found;
    }
    return snapshot.teams[0] || null;
  }, [snapshot, selectedTeamId]);

  const evidenceStats = useMemo(() => {
    const teams = snapshot?.teams || [];
    const total = teams.length || 1;
    return EVIDENCE_ITEMS.map((item) => {
      let inspectedCount = 0;
      let solvedCount = 0;
      let fullPointsCount = 0;
      for (const t of teams) {
        if (t.inspectedIds?.includes(item.id)) inspectedCount += 1;
        if (t.solvedIds?.includes(item.id)) solvedCount += 1;
        if (t.itemScores?.[item.id]?.points === 15) fullPointsCount += 1;
      }
      return {
        id: item.id,
        title: item.title,
        inspectedCount,
        solvedCount,
        fullPointsCount,
        solveRatePct: teams.length > 0 ? Math.round((solvedCount / total) * 100) : 0,
      };
    });
  }, [snapshot]);

  if (!authorized) {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center bg-canvas px-4 text-ink">
        <div className="panel w-full max-w-md overflow-hidden">
          <div className="panel-head">
            <span className="flex items-center gap-2">
              <KeyRound className="h-4 w-4" />
              <span>Organizer Analytics · Restricted</span>
            </span>
            <span className="text-xs font-normal text-ink-3">Case UF-047</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 p-6">
            <p className="text-sm leading-relaxed text-ink-2">
              This monitoring console is restricted to event organizers. Enter your server organizer passkey to view live teams, scores, and exports.
            </p>

            <div>
              <label htmlFor="analytics-passkey" className="field-label">
                Organizer Passkey
              </label>
              <input
                id="analytics-passkey"
                type="password"
                required
                autoFocus
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Enter organizer passkey"
                className="input"
              />
            </div>

            {authError && (
              <p role="alert" className="text-sm text-danger">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn btn-primary !min-h-11 w-full"
            >
              {authLoading ? 'Authenticating...' : 'Unlock Organizer Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const s = snapshot?.summary || {
    totalRegisteredTeams: 0,
    currentlyActiveTeams: 0,
    completedTeams: 0,
    teamsYetToStart: 0,
    averageScore: 0,
    highestScore: 0,
    averageCompletionTimeSeconds: null,
    fastestCompletionTimeSeconds: null,
  };

  const kpis = [
    { label: 'Total Registered Teams', value: s.totalRegisteredTeams, icon: Users },
    { label: 'Currently Active', value: s.currentlyActiveTeams, icon: Activity },
    { label: 'Completed Teams', value: s.completedTeams, icon: CheckCircle2 },
    { label: 'Yet To Start', value: s.teamsYetToStart, icon: Clock },
    { label: 'Average Score', value: `${s.averageScore} / 105`, icon: BarChart3 },
    { label: 'Highest Score', value: `${s.highestScore} / 105`, icon: Trophy },
    {
      label: 'Avg Completion Time',
      value: formatDuration(s.averageCompletionTimeSeconds),
      icon: Clock,
    },
    {
      label: 'Fastest Completion',
      value: formatDuration(s.fastestCompletionTimeSeconds),
      icon: Shield,
    },
  ];

  return (
    <div className="app-shell min-h-screen bg-canvas text-ink">
      {/* Dedicated Organizer Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-sheet px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold tracking-wide text-ink sm:text-lg">
                THE UNKNOWN FILES · ORGANIZER ANALYTICS
              </h1>
              <span className="etag">UF-047</span>
              <span className="inline-flex items-center gap-1.5 rounded border border-accent/45 bg-[#06261b] px-2 py-0.5 font-mono text-[11px] text-accent">
                <Radio className="h-3 w-3" />
                <span>{syncMode === 'sse' ? 'LIVE SSE' : 'LIVE POLLING'}</span>
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs text-ink-3">
              Private Monitoring Console · Last sync: {formatTime(snapshot?.generatedAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CornerLogos />
            <button type="button" onClick={fetchAnalytics} className="btn">
              <RefreshCw />
              <span className="hidden sm:inline">Sync Now</span>
            </button>
            <button type="button" onClick={() => handleExportCsv('leaderboard')} className="btn btn-primary">
              <Download />
              <span>Export Leaderboard CSV</span>
            </button>
            <button type="button" onClick={handleLogout} className="btn">
              <LogOut />
              <span className="hidden sm:inline">Lock / Sign Out</span>
            </button>
          </div>
        </div>

        {/* Organizer Navigation Tabs */}
        <div className="mx-auto mt-3 flex max-w-7xl flex-wrap gap-2 border-t border-line pt-3">
          {[
            ['leaderboard', 'Live Overview & Leaderboard'],
            ['team', 'Individual Team Analytics'],
            ['evidence', 'Evidence Analytics & Exports'],
            ['answers', 'Answer Key Reference'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              className={`btn ${activeView === id ? 'btn-primary' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* 8 Summary Statistics */}
        <section aria-label="Event summary statistics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map(({ label, value, icon: Icon }) => (
            <div key={label} className="panel p-4">
              <div className="flex items-center justify-between text-ink-3">
                <span className="font-mono text-[11px] uppercase tracking-wider">{label}</span>
                <Icon className="h-4 w-4 text-accent" strokeWidth={1.5} />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-ink">{value}</p>
            </div>
          ))}
        </section>

        {/* VIEW 1: LIVE LEADERBOARD */}
        {activeView === 'leaderboard' && (
          <section className="panel overflow-hidden">
            <div className="panel-head">
              <span>Private Live Leaderboard ({filteredLeaderboard.length} teams)</span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter team or member..."
                    className="input !w-48 !pl-8 !py-1.5 text-xs"
                  />
                </div>
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value)}
                  aria-label="Sort leaderboard"
                  className="input !w-auto !py-1.5 text-xs"
                >
                  <option value="winners">Sort: Winners (Badges ↓ · Time ↑)</option>
                  <option value="submission_asc">Sort: Submission Time ↑ (Asc)</option>
                  <option value="duration_asc">Sort: Fastest Duration ↑</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="input !w-auto !py-1.5 text-xs"
                >
                  <option value="All">All statuses</option>
                  <option value="Registered">Registered</option>
                  <option value="Active">Active</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Team &amp; Roster</th>
                    <th>Status</th>
                    <th>Badges Achieved</th>
                    <th>Score &amp; XP</th>
                    <th>Submission Time (Asc)</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeaderboard.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-sm text-ink-3">
                        No teams registered yet. Teams appear automatically as participants join on the main website.
                      </td>
                    </tr>
                  ) : (
                    filteredLeaderboard.map((row) => {
                      const badgeIds = row.badgesAchieved?.ids || [];
                      return (
                        <tr
                          key={row.teamId}
                          onClick={() => {
                            setSelectedTeamId(row.teamId);
                            setActiveView('team');
                          }}
                          className="cursor-pointer"
                        >
                          <td className="font-mono font-bold text-accent">#{row.displayRank}</td>
                          <td>
                            <div className="font-semibold text-ink">{row.teamName}</div>
                            <div className="font-mono text-xs text-ink-3">
                              {row.teamId}
                              {row.members ? ` · ${row.members}` : ''}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] uppercase ${
                                STATUS_BADGE[row.status] || STATUS_BADGE.Registered
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td>
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="font-mono text-xs font-bold text-ink">
                                {badgeIds.length}/7
                              </span>
                              {badgeIds.map((id) => (
                                <span
                                  key={id}
                                  className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent"
                                >
                                  {id}
                                </span>
                              ))}
                              {row.badgesAchieved?.allSolved && (
                                <span className="rounded border border-[#ef4444]/50 bg-[#2a0a0a] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#fca5a5]">
                                  DOOMSDAY
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="font-mono font-bold text-ink">
                            {row.score} <span className="text-xs font-normal text-ink-3">/ 105 · {row.xp} XP</span>
                          </td>
                          <td className="font-mono text-xs text-ink-2">
                            {formatDateTime(row.submittedAt)}
                          </td>
                          <td className="font-mono text-xs">{formatDuration(row.durationSeconds)}</td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTeamId(row.teamId);
                                  setActiveView('team');
                                }}
                                className="btn !min-h-8 !px-2.5 !py-1 text-xs"
                              >
                                Inspect
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === row.teamId}
                                onClick={() => handleDeleteTeam(row.teamId)}
                                aria-label={`Remove ${row.teamName}`}
                                className="btn !min-h-8 !px-2 !py-1 text-danger"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW 2: INDIVIDUAL TEAM ANALYTICS */}
        {activeView === 'team' && (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Team Selector Sidebar */}
            <aside className="panel overflow-hidden lg:col-span-4">
              <div className="panel-head">
                <span>Select Team ({snapshot?.teams?.length || 0})</span>
              </div>
              <div className="max-h-[540px] divide-y divide-line overflow-y-auto">
                {(snapshot?.teams || []).map((t) => (
                  <button
                    key={t.teamId}
                    type="button"
                    onClick={() => setSelectedTeamId(t.teamId)}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors cursor-pointer ${
                      selectedTeam?.teamId === t.teamId ? 'bg-selected' : 'hover:bg-sunken'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{t.teamName}</p>
                      <p className="font-mono text-xs text-ink-3">
                        {t.teamId} · {t.status}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold text-accent">
                      {t.totalScore}/105
                    </span>
                  </button>
                ))}
                {(snapshot?.teams || []).length === 0 && (
                  <p className="p-4 text-sm text-ink-3">No teams recorded yet.</p>
                )}
              </div>
            </aside>

            {/* Team Detail View */}
            <div className="space-y-6 lg:col-span-8">
              {!selectedTeam ? (
                <div className="panel p-8 text-center text-sm text-ink-3">
                  Select a team to view detailed timestamps, inspection logs, and evidence scores.
                </div>
              ) : (
                <>
                  <section className="panel overflow-hidden">
                    <div className="panel-head">
                      <span>
                        {selectedTeam.teamName} ({selectedTeam.teamId})
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportCsv('team', selectedTeam.teamId)}
                          className="btn !min-h-8 !px-3 !py-1 text-xs"
                        >
                          <Download />
                          <span>Export Team CSV</span>
                        </button>
                      </div>
                    </div>

                    <dl className="fields">
                      <div>
                        <dt>Status</dt>
                        <dd>{selectedTeam.status}</dd>
                      </div>
                      <div>
                        <dt>Members</dt>
                        <dd>{selectedTeam.members || 'Not provided'}</dd>
                      </div>
                      <div>
                        <dt>Total Score</dt>
                        <dd className="font-mono font-bold text-accent">
                          {selectedTeam.totalScore} / 105 ({selectedTeam.xp} XP)
                        </dd>
                      </div>
                      <div>
                        <dt>Badges Achieved</dt>
                        <dd className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-semibold text-ink">
                            {selectedTeam.badgesAchieved?.count || 0} / 7
                          </span>
                          {(selectedTeam.badgesAchieved?.titles || []).map((t) => (
                            <span
                              key={t}
                              className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent"
                            >
                              {t}
                            </span>
                          ))}
                        </dd>
                      </div>
                      <div>
                        <dt>Registration Time</dt>
                        <dd className="font-mono text-xs">{formatDateTime(selectedTeam.registeredAt)}</dd>
                      </div>
                      <div>
                        <dt>Investigation Start</dt>
                        <dd className="font-mono text-xs">{formatDateTime(selectedTeam.startedAt)}</dd>
                      </div>
                      <div>
                        <dt>Last Activity</dt>
                        <dd className="font-mono text-xs">{formatDateTime(selectedTeam.lastActivityAt)}</dd>
                      </div>
                      <div>
                        <dt>Final Submission</dt>
                        <dd className="font-mono text-xs">{formatDateTime(selectedTeam.submittedAt)}</dd>
                      </div>
                      <div>
                        <dt>Total Time Taken</dt>
                        <dd className="font-mono text-xs">{formatDuration(selectedTeam.durationSeconds)}</dd>
                      </div>
                    </dl>
                  </section>

                  {/* E-01 to E-07 Breakdown */}
                  <section className="panel overflow-hidden">
                    <div className="panel-head">
                      <span>Evidence-Wise Breakdown (E-01 – E-07)</span>
                      <span className="text-xs font-normal text-ink-3">
                        Inspected: {selectedTeam.inspectedIds.length} / 7
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="tbl">
                        <thead>
                          <tr>
                            <th>Evidence</th>
                            <th>Inspected</th>
                            <th>Badge Status</th>
                            <th>Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {EVIDENCE_ITEMS.map((item) => {
                            const inspected = selectedTeam.inspectedIds.includes(item.id);
                            const logEntry = selectedTeam.inspectionLog?.find(
                              (l) => l.evidenceId === item.id
                            );
                            const badgeUnlocked = selectedTeam.solvedIds?.includes(item.id);
                            const itemScore = selectedTeam.itemScores?.[item.id];
                            return (
                              <tr key={item.id}>
                                <td>
                                  <span className="etag">{item.id}</span>
                                  <div className="mt-1 text-xs text-ink-3">{item.title}</div>
                                </td>
                                <td className="font-mono text-xs">
                                  {inspected ? (
                                    <span className="text-accent">
                                      Yes ({formatTime(logEntry?.inspectedAt)})
                                    </span>
                                  ) : (
                                    <span className="text-ink-3">No</span>
                                  )}
                                </td>
                                <td className="font-mono text-xs">
                                  {badgeUnlocked ? (
                                    <span className="inline-flex items-center gap-1 rounded border border-accent/40 bg-accent/10 px-2 py-0.5 text-accent">
                                      <Award className="h-3 w-3" />
                                      <span>UNLOCKED</span>
                                    </span>
                                  ) : (
                                    <span className="text-ink-3">Locked</span>
                                  )}
                                </td>
                                <td className="font-mono font-bold">
                                  {itemScore ? `${itemScore.points} / 15` : '0 / 15'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: EVIDENCE ANALYTICS & CSV EXPORTS */}
        {activeView === 'evidence' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="panel overflow-hidden lg:col-span-7">
              <div className="panel-head">
                <span>Evidence Solve Rate Across All Teams</span>
              </div>
              <div className="space-y-4 p-5">
                {evidenceStats.map((ev) => (
                  <div key={ev.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <span className="etag">{ev.id}</span>
                        <span>{ev.title}</span>
                      </span>
                      <span className="font-mono text-ink-3">
                        Solved: {ev.solvedCount} · Full 15pts: {ev.fullPointsCount} ({ev.solveRatePct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
                      <div
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${ev.solveRatePct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel overflow-hidden lg:col-span-5">
              <div className="panel-head">
                <span>Export Event Data (CSV)</span>
                <FileSpreadsheet className="h-4 w-4 text-accent" />
              </div>
              <div className="space-y-3 p-5">
                <p className="text-xs leading-relaxed text-ink-3">
                  Download live CSV reports directly from the persistent event database for club records and judging.
                </p>

                {[
                  ['teams', 'Complete Team List (CSV)', 'All registered teams, statuses, timestamps & scores'],
                  ['leaderboard', 'Final Leaderboard (CSV)', 'Ranked teams sorted by score & completion time'],
                  ['breakdown', 'Evidence Score Breakdown (CSV)', 'Per-team E-01 through E-07 point matrix'],
                  ['summary', 'Event Summary (CSV)', 'Aggregate participation, averages & fastest time'],
                ].map(([type, title, desc]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleExportCsv(type)}
                    className="flex w-full items-center justify-between gap-3 rounded border border-line bg-sunken p-3.5 text-left transition-colors hover:border-accent/60 cursor-pointer"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-ink">{title}</p>
                      <p className="mt-0.5 text-xs text-ink-3">{desc}</p>
                    </div>
                    <Download className="h-4 w-4 shrink-0 text-accent" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* VIEW 4: ANSWER KEY REFERENCE */}
        {activeView === 'answers' && (
          <div className="space-y-4">
            {!answerKey ? (
              <div className="panel p-6 text-sm text-ink-3">Loading organizer answer key...</div>
            ) : (
              answerKey.items.map((item) => (
                <section key={item.id} className="panel overflow-hidden">
                  <h4 className="panel-head">
                    <span className="flex items-center gap-2">
                      <span className="etag">{item.id}</span>
                      <span>{item.title}</span>
                    </span>
                    <span className="text-xs font-normal text-ink-3">
                      Verdict: {item.expectedVerdict} (15 pts max)
                    </span>
                  </h4>
                  <dl className="fields">
                    <div>
                      <dt>Location</dt>
                      <dd>{item.location}</dd>
                    </div>
                    <div>
                      <dt>Explanation</dt>
                      <dd>{item.explanation}</dd>
                    </div>
                    <div>
                      <dt>Why Suspicious</dt>
                      <dd>{item.whySuspicious}</dd>
                    </div>
                  </dl>
                </section>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
