import crypto from 'node:crypto';
import {
  createTeamRecord,
  deleteTeamById,
  findTeamByCodeOrName,
  getTeamByExactName,
  getTeamById,
  listAllTeams,
  saveTeamRecord,
} from './db.js';
import { signTeamToken, verifyTeamToken } from './auth.js';
import {
  ACHIEVEMENTS,
  buildProgressionSnapshot,
  evaluateFindings,
  signProgressionState,
} from './evaluator.js';

const EVIDENCE_IDS = ACHIEVEMENTS.map((a) => a.id);
const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

function formatRosterSummary(leaderName, memberRoster, fallbackMembers = '') {
  const parts = [];
  if (Array.isArray(memberRoster) && memberRoster.length > 0) {
    for (const m of memberRoster) {
      if (!m?.name) continue;
      const tag = m.role === 'leader' ? ' (Leader)' : ' (Member)';
      parts.push(`${m.name}${tag}`);
    }
    return parts.join(', ');
  }
  if (leaderName && fallbackMembers) return `${leaderName} (Leader), ${fallbackMembers}`;
  if (leaderName) return `${leaderName} (Leader)`;
  return fallbackMembers || '';
}

function buildBadgesAchieved(solvedIds = []) {
  const clean = Array.isArray(solvedIds) ? solvedIds : [];
  const items = clean
    .map((id) => ACHIEVEMENT_MAP[id])
    .filter(Boolean)
    .map((a) => ({ id: a.id, title: a.title }));
  return {
    count: items.length,
    total: ACHIEVEMENTS.length,
    ids: items.map((i) => i.id),
    titles: items.map((i) => `${i.id}: ${i.title}`),
    allSolved: items.length === ACHIEVEMENTS.length,
  };
}

export function sanitizeTeamForParticipant(team) {
  if (!team) return null;
  return {
    teamId: team.teamId,
    teamName: team.teamName,
    leaderName: team.leaderName || '',
    members: team.members || '',
    memberRoster: Array.isArray(team.memberRoster) ? team.memberRoster : [],
    status: team.status,
    registeredAt: team.registeredAt,
    startedAt: team.startedAt,
    lastActivityAt: team.lastActivityAt,
    submittedAt: team.submittedAt,
    durationSeconds: team.durationSeconds,
    inspectedIds: team.inspectedIds || [],
    solvedIds: team.solvedIds || [],
    xp: Number(team.xp || 0),
    totalScore: Number(team.totalScore || 0),
  };
}

function sanitizeTeamForOrganizer(team) {
  const badges = buildBadgesAchieved(team.solvedIds);
  const cleanScores = {};
  for (const id of EVIDENCE_IDS) {
    const s = team.itemScores?.[id];
    if (s) {
      cleanScores[id] = {
        evidenceId: id,
        points: Number(s.points || 0),
        solved: Boolean(s.solved ?? (s.identificationCorrect && s.explanationCorrect)),
        identificationCorrect: Boolean(s.identificationCorrect),
        explanationCorrect: Boolean(s.explanationCorrect),
      };
    }
  }

  return {
    teamId: team.teamId,
    teamName: team.teamName,
    leaderName: team.leaderName || '',
    members: team.members || '',
    memberRoster: Array.isArray(team.memberRoster) ? team.memberRoster : [],
    status: team.status,
    registeredAt: team.registeredAt,
    startedAt: team.startedAt,
    lastActivityAt: team.lastActivityAt,
    submittedAt: team.submittedAt,
    durationSeconds: team.durationSeconds,
    inspectedIds: team.inspectedIds || [],
    inspectionLog: team.inspectionLog || [],
    itemScores: cleanScores,
    solvedIds: badges.ids,
    badgesAchieved: badges,
    totalScore: Number(team.totalScore || 0),
    correctCount: Number(team.correctCount || 0),
    incorrectCount: Number(team.incorrectCount || 0),
    xp: Number(team.xp || 0),
  };
}

function generateTeamId() {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `UF047-${token}`;
}

const MAX_TEAM_SIZE = 3;

export async function registerParticipantTeam({
  mode = 'leader',
  teamName,
  memberName,
  members = '',
  memberList = null,
  teamCode = '',
}) {
  const cleanMode = String(mode || 'leader').trim().toLowerCase() === 'member' ? 'member' : 'leader';
  const now = new Date().toISOString();

  if (cleanMode === 'member') {
    const lookupKey = String(teamCode || teamName || '').trim();
    if (lookupKey.length < 2) {
      const err = new Error('Enter your team Name or Team ID (e.g. UF047-XXXXX).');
      err.statusCode = 400;
      throw err;
    }
    const cleanMemberName = String(memberName || '').trim().slice(0, 48);
    if (cleanMemberName.length < 2) {
      const err = new Error('Enter your name (at least 2 characters).');
      err.statusCode = 400;
      throw err;
    }

    const existing = await findTeamByCodeOrName(lookupKey);
    if (!existing) {
      const err = new Error('Team not found. Check the Team ID or exact Team Name with your leader.');
      err.statusCode = 404;
      throw err;
    }

    const roster = Array.isArray(existing.memberRoster) ? [...existing.memberRoster] : [];
    const existingMemberIdx = roster.findIndex(
      (m) => String(m?.name || '').trim().toLowerCase() === cleanMemberName.toLowerCase()
    );

    if (existingMemberIdx < 0) {
      const err = new Error(
        `Your name "${cleanMemberName}" is not registered under "${existing.teamName}". Ask your Leader to register the whole team (max ${MAX_TEAM_SIZE} members).`
      );
      err.statusCode = 403;
      throw err;
    }

    const assignedRole = roster[existingMemberIdx].role === 'leader' ? 'leader' : 'member';
    const memberCanonicalName = roster[existingMemberIdx].name || cleanMemberName;
    roster[existingMemberIdx] = {
      ...roster[existingMemberIdx],
      joinedAt: roster[existingMemberIdx].joinedAt || now,
    };

    existing.memberRoster = roster;
    existing.members = formatRosterSummary(existing.leaderName, roster);
    existing.lastActivityAt = now;
    if (!existing.startedAt) existing.startedAt = now;
    if (existing.status === 'Registered') existing.status = 'Active';

    const saved = await saveTeamRecord(existing);
    const teamToken = signTeamToken({
      teamId: saved.teamId,
      memberName: memberCanonicalName,
      role: assignedRole,
    });
    const progression = buildProgressionSnapshot(saved.solvedIds || []);
    return {
      team: sanitizeTeamForParticipant(saved),
      member: { name: memberCanonicalName, role: assignedRole },
      teamToken,
      progression,
      progressToken: signProgressionState(progression.solvedIds),
    };
  }

  // Leader registration creates a new team (max 3 total members)
  const cleanName = String(teamName || '').trim().slice(0, 64);
  if (cleanName.length < 2) {
    const err = new Error('Team name must be at least 2 characters.');
    err.statusCode = 400;
    throw err;
  }

  const cleanLeader = String(memberName || '').trim().slice(0, 48);
  if (cleanLeader.length < 2) {
    const err = new Error('Leader name must be at least 2 characters.');
    err.statusCode = 400;
    throw err;
  }

  const duplicate = await getTeamByExactName(cleanName);
  if (duplicate) {
    const err = new Error(
      `Team "${cleanName}" is already registered (ID: ${duplicate.teamId}). Switch to "Member Sign-In" to join it, or pick a different team name.`
    );
    err.statusCode = 409;
    throw err;
  }

  const rawExtras = Array.isArray(memberList)
    ? memberList
    : String(members || '').split(',');

  const seenLower = new Set([cleanLeader.toLowerCase()]);
  const extraNames = [];
  for (const raw of rawExtras) {
    const trimmed = String(raw || '').trim().slice(0, 48);
    if (!trimmed) continue;
    if (trimmed.length < 2) {
      const err = new Error('Each member name must be at least 2 characters.');
      err.statusCode = 400;
      throw err;
    }
    const lower = trimmed.toLowerCase();
    if (seenLower.has(lower)) continue;
    seenLower.add(lower);
    extraNames.push(trimmed);
  }

  if (1 + extraNames.length > MAX_TEAM_SIZE) {
    const err = new Error(`Maximum team size is ${MAX_TEAM_SIZE} (1 Leader + up to 2 Members).`);
    err.statusCode = 400;
    throw err;
  }

  const memberRoster = [
    { name: cleanLeader, role: 'leader', joinedAt: now },
    ...extraNames.map((n) => ({ name: n, role: 'member', joinedAt: null })),
  ];

  const teamId = generateTeamId();
  const team = await createTeamRecord({
    teamId,
    teamName: cleanName,
    leaderName: cleanLeader,
    members: formatRosterSummary(cleanLeader, memberRoster),
    memberRoster,
  });

  const teamToken = signTeamToken({
    teamId: team.teamId,
    memberName: cleanLeader,
    role: 'leader',
  });
  const progression = buildProgressionSnapshot(team.solvedIds || []);

  return {
    team: sanitizeTeamForParticipant(team),
    member: { name: cleanLeader, role: 'leader' },
    teamToken,
    progression,
    progressToken: signProgressionState(progression.solvedIds),
  };
}

export async function getParticipantTeamState(teamToken) {
  const tokenInfo = verifyTeamToken(teamToken);
  if (!tokenInfo) {
    const err = new Error('Invalid or missing team session token.');
    err.statusCode = 401;
    throw err;
  }

  const team = await getTeamById(tokenInfo.teamId);
  if (!team) {
    const err = new Error('Team record not found or was removed.');
    err.statusCode = 404;
    throw err;
  }

  const progression = buildProgressionSnapshot(team.solvedIds || []);
  return {
    ok: true,
    team: sanitizeTeamForParticipant(team),
    member: { name: tokenInfo.memberName || team.leaderName, role: tokenInfo.role },
    progression,
    progressToken: signProgressionState(progression.solvedIds),
  };
}

export async function removeParticipantTeam(teamToken) {
  const tokenInfo = verifyTeamToken(teamToken);
  if (!tokenInfo) {
    const err = new Error('Invalid or missing team session token.');
    err.statusCode = 401;
    throw err;
  }

  await deleteTeamById(tokenInfo.teamId);
  return {
    ok: true,
    removed: true,
    teamId: tokenInfo.teamId,
  };
}

export async function syncParticipantTeamEvent({
  teamToken,
  eventType,
  evidenceId,
  findings,
}) {
  const tokenInfo = verifyTeamToken(teamToken);
  if (!tokenInfo) {
    const err = new Error('Invalid or missing team session token.');
    err.statusCode = 401;
    throw err;
  }

  const team = await getTeamById(tokenInfo.teamId);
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
    const findingsArray = Array.isArray(findings)
      ? findings
      : findings && typeof findings === 'object'
      ? Object.values(findings)
      : [];

    const existingTeamToken = signProgressionState(team.solvedIds || []);
    evaluation = evaluateFindings(findingsArray, existingTeamToken);

    // Do NOT store participant written answer text on server; keep only badge/point state
    // Merge per evidence ID so teammates solving different items concurrently never clobber one another
    const mergedScores = { ...(team.itemScores || {}) };
    for (const row of evaluation.breakdown) {
      if (!row.submitted) continue;
      const prev = mergedScores[row.evidenceId];
      const nextSolved = Boolean(row.identificationCorrect && row.explanationCorrect);
      const prevPoints = Number(prev?.points || 0);
      if (!prev || row.points >= prevPoints) {
        mergedScores[row.evidenceId] = {
          evidenceId: row.evidenceId,
          points: row.points,
          solved: Boolean(prev?.solved || nextSolved),
          identificationCorrect: Boolean(prev?.identificationCorrect || row.identificationCorrect),
          explanationCorrect: Boolean(prev?.explanationCorrect || row.explanationCorrect),
        };
      }
    }

    const unionSolved = Array.from(
      new Set([
        ...(team.solvedIds || []),
        ...(evaluation.progression?.solvedIds || []),
      ])
    ).sort();

    let mergedTotalScore = 0;
    let mergedCorrectCount = 0;
    let mergedIncorrectCount = 0;
    const mergedBreakdown = [];

    for (const row of evaluation.breakdown) {
      const m = mergedScores[row.evidenceId];
      if (m) {
        mergedTotalScore += Number(m.points || 0);
        if (m.identificationCorrect) mergedCorrectCount += 1;
        else mergedIncorrectCount += 1;
        mergedBreakdown.push({
          evidenceId: row.evidenceId,
          submitted: true,
          verdict: row.submitted ? row.verdict : undefined,
          identificationCorrect: m.identificationCorrect,
          explanationCorrect: m.explanationCorrect,
          points: m.points,
        });
      } else {
        mergedBreakdown.push(row);
      }
    }

    team.findings = {};
    team.itemScores = mergedScores;
    team.totalScore = mergedTotalScore;
    team.correctCount = mergedCorrectCount;
    team.incorrectCount = mergedIncorrectCount;
    team.solvedIds = unionSolved;
    team.xp = unionSolved.length * 100;

    const mergedProgression = buildProgressionSnapshot(unionSolved);
    const mergedProgressToken = signProgressionState(unionSolved);

    evaluation = {
      ...evaluation,
      totalScore: mergedTotalScore,
      submittedCount: Object.keys(mergedScores).length,
      correctCount: mergedCorrectCount,
      incorrectCount: mergedIncorrectCount,
      completionPct: Math.round((Object.keys(mergedScores).length / EVIDENCE_IDS.length) * 100),
      breakdown: mergedBreakdown,
      progression: mergedProgression,
      progressToken: mergedProgressToken,
    };

    if (eventType === 'submit_final') {
      team.status = 'Completed';
      team.submittedAt = team.submittedAt || now;
      const startRef = team.startedAt || team.registeredAt || team.submittedAt;
      team.durationSeconds = Math.max(
        1,
        Math.round((new Date(team.submittedAt).getTime() - new Date(startRef).getTime()) / 1000)
      );
    } else if (team.status !== 'Completed') {
      team.status = 'In Progress';
    }
  }

  const saved = await saveTeamRecord(team);
  const progression = buildProgressionSnapshot(saved.solvedIds || []);

  return {
    ok: true,
    team: sanitizeTeamForParticipant(saved),
    member: { name: tokenInfo.memberName || saved.leaderName, role: tokenInfo.role },
    progression,
    progressToken: signProgressionState(progression.solvedIds),
    evaluation,
  };
}

export function sortLeaderboardTeams(teams) {
  return [...teams].sort((a, b) => {
    const aDone = Boolean(a.submittedAt || a.status === 'Completed');
    const bDone = Boolean(b.submittedAt || b.status === 'Completed');
    if (aDone !== bDone) return aDone ? -1 : 1;

    const aBadges = Array.isArray(a.solvedIds) ? a.solvedIds.length : 0;
    const bBadges = Array.isArray(b.solvedIds) ? b.solvedIds.length : 0;
    if (bBadges !== aBadges) return bBadges - aBadges;

    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;

    // Ascending submission timestamp so earliest submitter wins ties
    if (a.submittedAt && b.submittedAt) {
      const diff = new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      if (diff !== 0) return diff;
    }

    if (
      typeof a.durationSeconds === 'number' &&
      typeof b.durationSeconds === 'number' &&
      a.durationSeconds !== b.durationSeconds
    ) {
      return a.durationSeconds - b.durationSeconds;
    }

    return new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime();
  });
}

export async function buildOrganizerAnalyticsSnapshot() {
  const rawTeams = await listAllTeams();
  const teams = rawTeams.map(sanitizeTeamForOrganizer);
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
    leaderName: team.leaderName,
    members: team.members,
    memberRoster: team.memberRoster,
    status: team.status,
    score: team.totalScore,
    maxScore: 105,
    xp: team.xp,
    badgesAchieved: team.badgesAchieved,
    inspectedCount: team.inspectedIds.length,
    submittedFindingsCount: Object.keys(team.itemScores || {}).length,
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
          'Leader',
          'Members',
          'Badges Achieved Count',
          'Badges Achieved List',
          'XP',
          'Score',
          'Max Score',
          'Completion Time',
          'Duration Seconds',
          'Status',
          'Submission Timestamp (UTC)',
        ],
        snapshot.leaderboard.map((row) => [
          row.rank,
          row.teamId,
          row.teamName,
          row.leaderName,
          row.members,
          row.badgesAchieved.count,
          row.badgesAchieved.titles.join(' | '),
          row.xp,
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
          'Badges Count',
          ...EVIDENCE_IDS.map((id) => `${id} Points`),
          'Total Score',
          'Submission Timestamp (UTC)',
        ],
        snapshot.teams.map((t) => [
          t.teamId,
          t.teamName,
          t.status,
          t.badgesAchieved.count,
          ...EVIDENCE_IDS.map((id) => t.itemScores?.[id]?.points ?? 0),
          t.totalScore,
          t.submittedAt || '',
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
          'Leader',
          'Members',
          'Status',
          'Registered At',
          'Started At',
          'Last Activity',
          'Submission Timestamp',
          'Duration',
          'Evidence ID',
          'Badge Title',
          'Badge Achieved',
          'Inspected',
          'Points (Max 15)',
        ],
        EVIDENCE_IDS.map((id) => {
          const itemScore = team.itemScores?.[id];
          const badge = ACHIEVEMENT_MAP[id];
          const achieved = team.solvedIds.includes(id);
          return [
            team.teamId,
            team.teamName,
            team.leaderName,
            team.members,
            team.status,
            team.registeredAt || '',
            team.startedAt || '',
            team.lastActivityAt || '',
            team.submittedAt || '',
            formatDurationText(team.durationSeconds),
            id,
            badge?.title || '',
            achieved ? 'Yes' : 'No',
            team.inspectedIds.includes(id) ? 'Yes' : 'No',
            itemScore?.points ?? 0,
          ];
        })
      ),
    };
  }

  // Default: 'teams' — complete team list sorted by submission time ascending
  const bySubmissionAsc = [...snapshot.teams].sort((a, b) => {
    if (a.submittedAt && b.submittedAt) {
      return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
    }
    if (a.submittedAt) return -1;
    if (b.submittedAt) return 1;
    return new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime();
  });

  return {
    filename: 'uf047-teams.csv',
    csv: toCsv(
      [
        'Team ID',
        'Team Name',
        'Leader',
        'Members',
        'Status',
        'Registered At',
        'Started At',
        'Last Activity At',
        'Badges Achieved Count',
        'Badges Achieved',
        'Total Score',
        'XP',
        'Submission Timestamp',
        'Completion Time',
      ],
      bySubmissionAsc.map((t) => [
        t.teamId,
        t.teamName,
        t.leaderName,
        t.members,
        t.status,
        t.registeredAt || '',
        t.startedAt || '',
        t.lastActivityAt || '',
        t.badgesAchieved.count,
        t.badgesAchieved.titles.join(' | '),
        t.totalScore,
        t.xp,
        t.submittedAt || '',
        formatDurationText(t.durationSeconds),
      ])
    ),
  };
}
