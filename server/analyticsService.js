import crypto from 'node:crypto';
import {
  createTeamRecord,
  deleteTeamById,
  getTeamById,
  listAllTeams,
  saveTeamRecord,
} from './db.js';
import { signTeamToken, verifyTeamToken } from './auth.js';
import {
  ACHIEVEMENTS,
  evaluateFindings,
  signProgressionState,
} from './evaluator.js';

const EVIDENCE_IDS = ACHIEVEMENTS.map((a) => a.id);

export function sanitizeTeamForParticipant(team) {
  if (!team) return null;
  return {
    teamId: team.teamId,
    teamName: team.teamName,
    members: team.members,
    status: team.status,
    registeredAt: team.registeredAt,
    startedAt: team.startedAt,
    lastActivityAt: team.lastActivityAt,
    submittedAt: team.submittedAt,
    durationSeconds: team.durationSeconds,
    inspectedIds: team.inspectedIds,
    findings: team.findings,
  };
}

function generateTeamId() {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `UF047-${token}`;
}

export async function registerParticipantTeam({ teamName, members = '' }) {
  const cleanName = String(teamName || '').trim().slice(0, 64);
  if (cleanName.length < 2) {
    throw new Error('Team name must be at least 2 characters.');
  }
  const cleanMembers = String(members || '').trim().slice(0, 160);
  const teamId = generateTeamId();
  const team = await createTeamRecord({
    teamId,
    teamName: cleanName,
    members: cleanMembers,
  });
  const teamToken = signTeamToken(team.teamId);
  return {
    team: sanitizeTeamForParticipant(team),
    teamToken,
  };
}

export async function syncParticipantTeamEvent({
  teamToken,
  eventType,
  evidenceId,
  findings,
  progressToken,
}) {
  const teamId = verifyTeamToken(teamToken);
  if (!teamId) {
    const err = new Error('Invalid or missing team session token.');
    err.statusCode = 401;
    throw err;
  }

  const team = await getTeamById(teamId);
  if (!team) {
    const err = new Error('Team record not found.');
    err.statusCode = 404;
    throw err;
  }

  const now = new Date().toISOString();
  team.lastActivityAt = now;

  if (
    !team.startedAt &&
    ['start', 'inspect', 'save_finding', 'submit_final'].includes(eventType)
  ) {
    team.startedAt = now;
  }

  if (eventType === 'start' && team.status === 'Registered') {
    team.status = 'Active';
  }

  if (eventType === 'inspect' && typeof evidenceId === 'string') {
    const cleanId = evidenceId.trim().toUpperCase();
    if (EVIDENCE_IDS.includes(cleanId)) {
      if (!team.inspectedIds.includes(cleanId)) {
        team.inspectedIds = [...team.inspectedIds, cleanId].sort();
      }
      if (!team.inspectionLog.some((entry) => entry.evidenceId === cleanId)) {
        team.inspectionLog = [
          ...team.inspectionLog,
          { evidenceId: cleanId, inspectedAt: now },
        ];
      }
      if (team.status !== 'Completed') {
        team.status = 'In Progress';
      }
    }
  }

  let evaluation = null;

  if (eventType === 'save_finding' || eventType === 'submit_final' || eventType === 'delete_finding') {
    const mergedFindings =
      findings && typeof findings === 'object' && !Array.isArray(findings)
        ? findings
        : Array.isArray(findings)
        ? Object.fromEntries(
            findings
              .filter((f) => f && typeof f.evidenceId === 'string')
              .map((f) => [f.evidenceId.trim().toUpperCase(), f])
          )
        : team.findings;

    team.findings = mergedFindings;

    const currentProgressToken =
      progressToken || signProgressionState(team.solvedIds || []);

    evaluation = evaluateFindings(Object.values(mergedFindings), currentProgressToken);

    const nextScores = {};
    for (const row of evaluation.breakdown) {
      if (row.submitted) {
        const rawFinding = mergedFindings[row.evidenceId] || {};
        nextScores[row.evidenceId] = {
          evidenceId: row.evidenceId,
          verdict: row.verdict,
          explanation: String(rawFinding.explanation || ''),
          points: row.points,
          identificationCorrect: row.identificationCorrect,
          explanationCorrect: row.explanationCorrect,
        };
      }
    }

    team.itemScores = nextScores;
    team.totalScore = evaluation.totalScore;
    team.correctCount = evaluation.correctCount;
    team.incorrectCount = evaluation.incorrectCount;
    team.solvedIds = evaluation.progression.solvedIds;
    team.xp = evaluation.progression.xp;

    if (eventType === 'submit_final') {
      team.status = 'Completed';
      team.submittedAt = now;
      const startRef = team.startedAt || team.registeredAt || now;
      team.durationSeconds = Math.max(
        1,
        Math.round((new Date(now).getTime() - new Date(startRef).getTime()) / 1000)
      );
    } else if (team.status !== 'Completed') {
      team.status = 'In Progress';
    }
  }

  const saved = await saveTeamRecord(team);
  return {
    ok: true,
    team: sanitizeTeamForParticipant(saved),
    evaluation,
  };
}

export function sortLeaderboardTeams(teams) {
  return [...teams].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;

    const aDone = a.status === 'Completed' && a.durationSeconds !== null;
    const bDone = b.status === 'Completed' && b.durationSeconds !== null;
    if (aDone !== bDone) return aDone ? -1 : 1;

    if (aDone && bDone && a.durationSeconds !== b.durationSeconds) {
      return a.durationSeconds - b.durationSeconds;
    }

    if (a.submittedAt && b.submittedAt) {
      const diff = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      if (diff !== 0) return diff;
    }

    return new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime();
  });
}

export async function buildOrganizerAnalyticsSnapshot() {
  const teams = await listAllTeams();
  const sorted = sortLeaderboardTeams(teams);

  const completedTeams = teams.filter((t) => t.status === 'Completed');
  const activeTeams = teams.filter(
    (t) => t.status === 'Active' || t.status === 'In Progress'
  );
  const yetToStartTeams = teams.filter((t) => t.status === 'Registered');

  const totalTeams = teams.length;
  const scoreSum = teams.reduce((acc, t) => acc + Number(t.totalScore || 0), 0);
  const averageScore = totalTeams > 0 ? Number((scoreSum / totalTeams).toFixed(1)) : 0;
  const highestScore =
    totalTeams > 0 ? Math.max(...teams.map((t) => Number(t.totalScore || 0))) : 0;

  const durations = completedTeams
    .map((t) => t.durationSeconds)
    .filter((d) => typeof d === 'number' && d >= 0);

  const averageCompletionTimeSeconds =
    durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : null;

  const fastestCompletionTimeSeconds =
    durations.length > 0 ? Math.min(...durations) : null;

  const leaderboard = sorted.map((team, idx) => ({
    rank: idx + 1,
    teamId: team.teamId,
    teamName: team.teamName,
    members: team.members,
    status: team.status,
    score: team.totalScore,
    maxScore: 105,
    inspectedCount: team.inspectedIds.length,
    submittedFindingsCount: Object.keys(team.findings || {}).length,
    durationSeconds: team.durationSeconds,
    submittedAt: team.submittedAt,
    registeredAt: team.registeredAt,
    startedAt: team.startedAt,
    lastActivityAt: team.lastActivityAt,
  }));

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalRegisteredTeams: totalTeams,
      currentlyActiveTeams: activeTeams.length,
      completedTeams: completedTeams.length,
      teamsYetToStart: yetToStartTeams.length,
      averageScore,
      highestScore,
      averageCompletionTimeSeconds,
      fastestCompletionTimeSeconds,
    },
    leaderboard,
    teams: sorted,
  };
}

export async function removeTeamRecord(teamId) {
  return deleteTeamById(teamId);
}

function csvCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers, rows) {
  const lines = [headers.map(csvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvCell).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

export function formatDurationText(seconds) {
  if (seconds === null || seconds === undefined) return '—';
  const s = Math.max(0, Number(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m ${rem}s`;
  }
  return `${mins}m ${rem}s`;
}

export async function buildCsvExport(type, teamId = '') {
  const snapshot = await buildOrganizerAnalyticsSnapshot();

  if (type === 'summary') {
    const s = snapshot.summary;
    return {
      filename: 'uf047-event-summary.csv',
      csv: toCsv(
        ['Metric', 'Value'],
        [
          ['Case ID', 'UF-047'],
          ['Generated At (UTC)', snapshot.generatedAt],
          ['Total Registered Teams', s.totalRegisteredTeams],
          ['Currently Active Teams', s.currentlyActiveTeams],
          ['Completed Teams', s.completedTeams],
          ['Teams Yet To Start', s.teamsYetToStart],
          ['Average Score (out of 105)', s.averageScore],
          ['Highest Score (out of 105)', s.highestScore],
          ['Average Completion Time', formatDurationText(s.averageCompletionTimeSeconds)],
          ['Fastest Completion Time', formatDurationText(s.fastestCompletionTimeSeconds)],
        ]
      ),
    };
  }

  if (type === 'leaderboard') {
    return {
      filename: 'uf047-leaderboard.csv',
      csv: toCsv(
        [
          'Rank',
          'Team ID',
          'Team Name',
          'Members',
          'Score',
          'Max Score',
          'Completion Time',
          'Duration Seconds',
          'Status',
          'Final Submission Timestamp',
        ],
        snapshot.leaderboard.map((row) => [
          row.rank,
          row.teamId,
          row.teamName,
          row.members,
          row.score,
          row.maxScore,
          formatDurationText(row.durationSeconds),
          row.durationSeconds ?? '',
          row.status,
          row.submittedAt || '',
        ])
      ),
    };
  }

  if (type === 'breakdown') {
    return {
      filename: 'uf047-evidence-breakdown.csv',
      csv: toCsv(
        [
          'Team ID',
          'Team Name',
          'Status',
          ...EVIDENCE_IDS.map((id) => `${id} Points`),
          'Total Score',
        ],
        snapshot.teams.map((t) => [
          t.teamId,
          t.teamName,
          t.status,
          ...EVIDENCE_IDS.map((id) => t.itemScores?.[id]?.points ?? 0),
          t.totalScore,
        ])
      ),
    };
  }

  if (type === 'team' && teamId) {
    const team = snapshot.teams.find((t) => t.teamId === teamId);
    if (!team) {
      throw new Error(`Team ${teamId} not found.`);
    }
    return {
      filename: `uf047-team-${team.teamId.toLowerCase()}.csv`,
      csv: toCsv(
        [
          'Team ID',
          'Team Name',
          'Members',
          'Status',
          'Registered At',
          'Started At',
          'Last Activity',
          'Submitted At',
          'Duration',
          'Evidence ID',
          'Inspected',
          'Submitted Verdict',
          'Points (Max 15)',
          'Submitted Explanation',
        ],
        EVIDENCE_IDS.map((id) => {
          const itemScore = team.itemScores?.[id];
          const finding = team.findings?.[id];
          return [
            team.teamId,
            team.teamName,
            team.members,
            team.status,
            team.registeredAt || '',
            team.startedAt || '',
            team.lastActivityAt || '',
            team.submittedAt || '',
            formatDurationText(team.durationSeconds),
            id,
            team.inspectedIds.includes(id) ? 'Yes' : 'No',
            finding?.verdict || itemScore?.verdict || '',
            itemScore?.points ?? 0,
            finding?.explanation || '',
          ];
        })
      ),
    };
  }

  // Default: 'teams' — complete team list
  return {
    filename: 'uf047-teams.csv',
    csv: toCsv(
      [
        'Team ID',
        'Team Name',
        'Members',
        'Status',
        'Registered At',
        'Started At',
        'Last Activity At',
        'Evidence Inspected Count',
        'Findings Submitted Count',
        'Total Score',
        'XP',
        'Final Submission At',
        'Completion Time',
      ],
      snapshot.teams.map((t) => [
        t.teamId,
        t.teamName,
        t.members,
        t.status,
        t.registeredAt || '',
        t.startedAt || '',
        t.lastActivityAt || '',
        t.inspectedIds.length,
        Object.keys(t.findings || {}).length,
        t.totalScore,
        t.xp,
        t.submittedAt || '',
        formatDurationText(t.durationSeconds),
      ])
    ),
  };
}
