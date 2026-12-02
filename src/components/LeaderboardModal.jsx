import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Download, KeyRound, RefreshCw, Trash2, Trophy, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

function formatSubmissionTime(iso) {
  if (!iso) return 'Not submitted';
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

export default function LeaderboardModal({ isOpen, onClose }) {
  const [passkey, setPasskey] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [sortMode, setSortMode] = useState('winners'); // 'winners' | 'duration_asc' | 'submission_asc'
  const [error, setError] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setPasskey('');
      setSessionToken('');
      setAdminLoginOpen(false);
      setSnapshot(null);
      setError('');
      setAuthError('');
      setLoading(false);
    }
  }, [isOpen]);

  const fetchLeaderboard = useCallback(async (token = '') => {
    try {
      const res = await fetch(token ? '/api/organizer/analytics' : '/api/leaderboard', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      if (res.status === 401) {
        setSessionToken('');
        setSnapshot(null);
        setError('Admin session expired. Reloading the public leaderboard.');
        return;
      }
      if (!res.ok) {
        setError('Unable to load the leaderboard. Try refreshing.');
        return;
      }
      setError('');
      const data = await res.json();
      setSnapshot(data);
    } catch {
      setError('Server connection failed. Try refreshing.');
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    fetchLeaderboard(sessionToken);
    const timer = setInterval(() => fetchLeaderboard(sessionToken), 4000);
    return () => clearInterval(timer);
  }, [isOpen, sessionToken, fetchLeaderboard]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res = await fetch('/api/organizer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized || !data.sessionToken) {
        soundEngine.playAlert();
        setAuthError(data.error || 'The passkey is not correct.');
      } else {
        soundEngine.playSuccess();
        setPasskey('');
        setSessionToken(data.sessionToken);
        setAdminLoginOpen(false);
        await fetchLeaderboard(data.sessionToken);
      }
    } catch {
      soundEngine.playAlert();
      setAuthError('Server connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (!sessionToken) return;
    if (!window.confirm(`Remove team ${teamId} from the leaderboard?`)) return;
    setDeletingId(teamId);
    try {
      await fetch(`/api/organizer/team?teamId=${encodeURIComponent(teamId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      await fetchLeaderboard(sessionToken);
    } finally {
      setDeletingId('');
    }
  };

  const handleExportCsv = () => {
    if (!sessionToken) return;
    const params = new URLSearchParams({
      type: 'leaderboard',
      token: sessionToken,
    });
    window.open(`/api/organizer/export?${params.toString()}`, '_blank');
  };

  const rows = useMemo(() => {
    const list = snapshot?.leaderboard || [];
    if (sortMode === 'duration_asc') {
      return [...list].sort((a, b) => {
        const aHas = typeof a.durationSeconds === 'number';
        const bHas = typeof b.durationSeconds === 'number';
        if (aHas !== bHas) return aHas ? -1 : 1;
        if (aHas && bHas && a.durationSeconds !== b.durationSeconds) {
          return a.durationSeconds - b.durationSeconds;
        }
        return (b.badgesAchieved?.count || 0) - (a.badgesAchieved?.count || 0);
      });
    }
    if (sortMode === 'submission_asc') {
      return [...list].sort((a, b) => {
        if (a.submittedAt && b.submittedAt) {
          const diff = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
          if (diff !== 0) return diff;
        }
        if (a.submittedAt) return -1;
        if (b.submittedAt) return 1;
        return new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime();
      });
    }
    // Default 'winners': highest badges (max 3), highest score (max 45), fastest time taken
    return list;
  }, [snapshot, sortMode]);

  if (!isOpen) return null;

  return (
    <div className="scrim" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Leaderboard"
        onClick={(e) => e.stopPropagation()}
        className="dialog max-w-4xl"
      >
        <div className="panel-head">
          <h3 className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-accent" />
            <span>Leaderboard · Badges Achieved &amp; Time Taken</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close leaderboard"
            className="btn"
          >
            <X />
          </button>
        </div>

          <div className="space-y-4 p-4">
            {error && <p role="alert" className="note">{error}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSortMode('winners')}
                  className={`btn !min-h-8 !px-3 !py-1 text-xs ${
                    sortMode === 'winners' ? 'btn-primary' : ''
                  }`}
                >
                  Winners (Badges ↓ · Time Taken ↑)
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('duration_asc')}
                  className={`btn !min-h-8 !px-3 !py-1 text-xs ${
                    sortMode === 'duration_asc' ? 'btn-primary' : ''
                  }`}
                >
                  Time Taken ↑ (Fastest)
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('submission_asc')}
                  className={`btn !min-h-8 !px-3 !py-1 text-xs ${
                    sortMode === 'submission_asc' ? 'btn-primary' : ''
                  }`}
                >
                  Submission Time ↑ (Asc)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fetchLeaderboard(sessionToken)}
                  className="btn !min-h-8 !px-2.5 !py-1 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh</span>
                </button>
                {sessionToken ? (
                  <>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="btn btn-primary !min-h-8 !px-3 !py-1 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSessionToken('');
                        fetchLeaderboard();
                      }}
                      className="btn !min-h-8 !px-3 !py-1 text-xs"
                    >
                      Exit admin
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAdminLoginOpen(true)}
                    className="btn !min-h-8 !px-3 !py-1 text-xs"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Admin login</span>
                  </button>
                )}
              </div>
            </div>

            {!sessionToken && adminLoginOpen && (
              <form onSubmit={handleUnlock} className="max-w-md space-y-4 rounded border border-line p-4">
                <p className="text-sm leading-relaxed text-ink-2">
                  Admin access is only needed for team management and CSV export.
                </p>
                <div>
                  <label htmlFor="leaderboard-passkey" className="field-label">
                    Passkey
                  </label>
                  <input
                    id="leaderboard-passkey"
                    type="password"
                    autoFocus
                    required
                    value={passkey}
                    onChange={(e) => setPasskey(e.target.value)}
                    placeholder="Enter passkey"
                    className="input"
                  />
                </div>
                {authError && <p role="alert" className="text-sm text-danger">{authError}</p>}
                <button type="submit" disabled={loading} className="btn btn-primary">
                  <KeyRound className="h-4 w-4" />
                  <span>{loading ? 'Checking passkey...' : 'Sign in as admin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminLoginOpen(false);
                    setPasskey('');
                    setAuthError('');
                  }}
                  className="btn"
                >
                  Cancel
                </button>
              </form>
            )}

            <div className="overflow-x-auto rounded border border-line">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Team Name{sessionToken ? ' & Members' : ''}</th>
                    <th>Score</th>
                    <th>Badges Achieved</th>
                    <th>Time Taken</th>
                    <th>Submission Time</th>
                    <th>Status</th>
                    {sessionToken && <th>Remove</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={sessionToken ? 8 : 7} className="py-8 text-center text-sm text-ink-3">
                        {snapshot
                          ? 'No teams registered yet.'
                          : error
                          ? 'Leaderboard unavailable.'
                          : 'Loading leaderboard...'}
                      </td>
                    </tr>
                  ) : (
                    rows.map((row, idx) => {
                      const badgeCount = row.badgesAchieved?.count || 0;
                      const badgeIds = row.badgesAchieved?.ids || [];
                      const solvedMysteries = row.badgesAchieved?.solvedMysteries || [];
                      return (
                        <tr key={row.teamId || `${row.rank}-${row.teamName}`}>
                          <td className="font-mono font-bold text-accent">#{idx + 1}</td>
                          <td>
                            <div className="font-semibold text-ink">{row.teamName}</div>
                            {sessionToken && (
                              <div className="font-mono text-xs text-ink-3">
                                {row.teamId}
                                {row.members ? ` · ${row.members}` : ''}
                              </div>
                            )}
                          </td>
                          <td className="font-mono text-xs font-semibold text-ink">
                            {row.score} / {row.maxScore}
                          </td>
                          <td>
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-ink">
                                <Award className="h-3.5 w-3.5 text-accent" />
                                {badgeCount}/3
                              </span>
                              {badgeIds.map((id) => (
                                <span
                                  key={id}
                                  className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent"
                                >
                                  {id}
                                </span>
                              ))}
                              {solvedMysteries.length > 0 && (
                                <span className="font-mono text-[10px] text-ink-3">
                                  ({solvedMysteries.join(', ')})
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="font-mono text-xs font-semibold text-ink">
                            {formatDuration(row.durationSeconds)}
                          </td>
                          <td className="font-mono text-xs text-ink-2">
                            {formatSubmissionTime(row.submittedAt)}
                          </td>
                          <td className="font-mono text-xs">{row.status}</td>
                          {sessionToken && <td>
                            <button
                              type="button"
                              disabled={deletingId === row.teamId}
                              onClick={() => handleDeleteTeam(row.teamId)}
                              aria-label={`Remove ${row.teamName}`}
                              className="btn !min-h-8 !px-2 !py-1 text-danger"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
      </div>
    </div>
  );
}
