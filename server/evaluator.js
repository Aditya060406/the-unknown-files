import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANSWER_KEY_PATH = path.resolve(__dirname, 'answerKey.json');

export const MAX_MYSTERIES = 3;
export const MAX_BADGES = 3;
export const MAX_SCORE = 45;
export const MAX_XP = 300;

export const RANKS = [
  { level: 0, minXp: 0, title: 'RECRUIT' },
  { level: 1, minXp: 100, title: 'FIELD INVESTIGATOR' },
  { level: 2, minXp: 200, title: 'CYBER OPERATIVE' },
  { level: 3, minXp: 300, title: 'DOOMSDAY PROTOCOL' },
];

export const ACHIEVEMENTS = [
  {
    id: 'B-01',
    tier: 1,
    title: 'FIRST SIGNAL',
    description: 'Verified 1 of 3 chosen mysteries from the archive.',
    xpReward: 100,
  },
  {
    id: 'B-02',
    tier: 2,
    title: 'SHADOW BREACH',
    description: 'Verified 2 of 3 chosen mysteries from the archive.',
    xpReward: 100,
  },
  {
    id: 'B-03',
    tier: 3,
    title: 'DOOMSDAY PROTOCOL',
    description: 'Verified all 3 chosen mysteries. The archive has been exposed.',
    xpReward: 100,
    isUltimate: true,
  },
];

const VALID_EVIDENCE_IDS = ['E-01', 'E-02', 'E-03', 'E-04', 'E-05', 'E-06', 'E-07'];

export function loadAnswerKey() {
  const raw = fs.readFileSync(ANSWER_KEY_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function getOrganizerPasskey() {
  return String(process.env.ORGANIZER_PASSKEY || '060406').trim();
}

function getProgressionSecret() {
  return (
    process.env.PROGRESSION_SECRET ||
    process.env.ORGANIZER_PASSKEY ||
    'uf047-division-seal-secret'
  );
}

export function signProgressionState(solvedEvidenceIds) {
  const cleanIds = Array.from(
    new Set(
      (Array.isArray(solvedEvidenceIds) ? solvedEvidenceIds : [])
        .map((id) => String(id).trim().toUpperCase())
        .filter((id) => VALID_EVIDENCE_IDS.includes(id))
    )
  )
    .sort()
    .slice(0, MAX_MYSTERIES);

  const payload = Buffer.from(
    JSON.stringify({ caseId: 'UF-047', version: 2, solvedIds: cleanIds }),
    'utf-8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getProgressionSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyProgressionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return [];
  }
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return [];

  const expectedSig = crypto
    .createHmac('sha256', getProgressionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return [];
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (parsed?.caseId !== 'UF-047' || parsed.version !== 2 || !Array.isArray(parsed.solvedIds)) {
      return [];
    }
    return parsed.solvedIds
      .filter((id) => VALID_EVIDENCE_IDS.includes(id))
      .slice(0, MAX_MYSTERIES);
  } catch {
    return [];
  }
}

export function buildProgressionSnapshot(solvedEvidenceIds) {
  const cleanEvidence = Array.from(
    new Set(
      (solvedEvidenceIds || []).filter((id) => VALID_EVIDENCE_IDS.includes(id))
    )
  )
    .sort()
    .slice(0, MAX_MYSTERIES);

  const completedCount = Math.min(MAX_MYSTERIES, cleanEvidence.length);
  const xp = completedCount * 100;
  const maxXp = MAX_XP;
  const currentRank = RANKS[Math.min(completedCount, RANKS.length - 1)];
  const nextRank =
    completedCount < RANKS.length - 1 ? RANKS[completedCount + 1] : null;

  return {
    xp,
    maxXp,
    level: currentRank.level,
    rank: currentRank.title,
    nextRank: nextRank ? nextRank.title : null,
    nextLevelXp: nextRank ? nextRank.minXp : maxXp,
    completedCount,
    totalCount: MAX_MYSTERIES,
    badgesCount: completedCount,
    totalBadges: MAX_BADGES,
    completionPct: Math.round((completedCount / MAX_MYSTERIES) * 100),
    solvedIds: cleanEvidence,
    allSolved: completedCount >= MAX_MYSTERIES,
    achievements: ACHIEVEMENTS.map((ach) => ({
      ...ach,
      unlocked: completedCount >= ach.tier,
    })),
  };
}

export function evaluateFindings(findingsInput, existingProgressToken = null) {
  const key = loadAnswerKey();
  const deduped = new Map();

  if (Array.isArray(findingsInput)) {
    for (const entry of findingsInput) {
      if (!entry || typeof entry.evidenceId !== 'string') continue;
      const cleanId = entry.evidenceId.trim().toUpperCase();
      if (!VALID_EVIDENCE_IDS.includes(cleanId)) continue;
      // Only allow up to 3 chosen mysteries in any submission
      if (!deduped.has(cleanId) && deduped.size >= MAX_MYSTERIES) continue;
      deduped.set(cleanId, {
        evidenceId: cleanId,
        verdict: String(entry.verdict || '').toLowerCase(),
        explanation: String(entry.explanation || '').trim(),
      });
    }
  }

  const previouslySolved = new Set(verifyProgressionToken(existingProgressToken));
  const updatedSolved = new Set(previouslySolved);

  let totalScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  const breakdown = [];

  for (const item of key.items) {
    const sub = deduped.get(item.id);
    if (!sub) {
      breakdown.push({
        evidenceId: item.id,
        submitted: false,
        identificationCorrect: false,
        explanationCorrect: false,
        points: 0,
      });
      continue;
    }

    const canSolveMore = previouslySolved.has(item.id) || updatedSolved.size < MAX_MYSTERIES;
    const idCorrect = canSolveMore && sub.verdict === item.expectedVerdict;
    const normalizedExp = sub.explanation.toLowerCase();
    const matchedKeywords = item.keywords.filter((kw) =>
      normalizedExp.includes(kw.toLowerCase())
    );
    const expCorrect =
      idCorrect && sub.explanation.length >= 10 && matchedKeywords.length >= 1;
    const solved = idCorrect && expCorrect;

    const points = (idCorrect ? 10 : 0) + (expCorrect ? 5 : 0);
    totalScore = Math.min(MAX_SCORE, totalScore + points);
    if (solved) {
      correctCount += 1;
      if (updatedSolved.size < MAX_MYSTERIES) {
        updatedSolved.add(item.id);
      }
    } else {
      incorrectCount += 1;
    }

    breakdown.push({
      evidenceId: item.id,
      submitted: true,
      verdict: sub.verdict,
      identificationCorrect: idCorrect,
      explanationCorrect: expCorrect,
      solved,
      points,
    });
  }

  const prevBadgeCount = Math.min(MAX_BADGES, previouslySolved.size);
  const progression = buildProgressionSnapshot(Array.from(updatedSolved));
  const progressToken = signProgressionState(progression.solvedIds);
  const newlyUnlocked = ACHIEVEMENTS.filter(
    (a) => a.tier > prevBadgeCount && a.tier <= progression.completedCount
  );

  return {
    caseId: key.caseId,
    totalScore,
    maxScore: MAX_SCORE,
    submittedCount: deduped.size,
    totalItems: MAX_MYSTERIES,
    correctCount,
    incorrectCount,
    completionPct: progression.completionPct,
    breakdown,
    progression,
    newlyUnlocked,
    progressToken,
  };
}
