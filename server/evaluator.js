import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANSWER_KEY_PATH = path.resolve(__dirname, 'answerKey.json');

export const RANKS = [
  { level: 0, minXp: 0, title: 'RECRUIT' },
  { level: 1, minXp: 100, title: 'FIELD INVESTIGATOR' },
  { level: 2, minXp: 200, title: 'INTELLIGENCE ANALYST' },
  { level: 3, minXp: 300, title: 'CYBER OPERATIVE' },
  { level: 4, minXp: 400, title: 'ARCHIVE SPECIALIST' },
  { level: 5, minXp: 500, title: 'BLACKSITE CLEARANCE' },
  { level: 6, minXp: 600, title: 'SHADOW COMMANDER' },
  { level: 7, minXp: 700, title: 'DOOMSDAY PROTOCOL' },
];

export const ACHIEVEMENTS = [
  {
    id: 'E-01',
    title: 'THE IMPOSTOR',
    description: 'Exposed the look-alike portal domain impersonating the official gateway.',
    xpReward: 100,
  },
  {
    id: 'E-02',
    title: 'IDENTITY CRISIS',
    description: 'Uncovered the altered company charter, year, and headquarters.',
    xpReward: 100,
  },
  {
    id: 'E-03',
    title: 'GHOST PERSONNEL',
    description: 'Identified the fabricated investigator record and phantom node.',
    xpReward: 100,
  },
  {
    id: 'E-04',
    title: 'SYSTEM COLLAPSE',
    description: 'Proved the uptime bulletin hid a Level 4 breach and volume wipe.',
    xpReward: 100,
  },
  {
    id: 'E-05',
    title: 'DARK TRANSMISSION',
    description: 'Intercepted the unencrypted external data-export relay link.',
    xpReward: 100,
  },
  {
    id: 'E-06',
    title: 'BROKEN TRUST',
    description: 'Caught the expired, self-signed certificate behind the false seal.',
    xpReward: 100,
  },
  {
    id: 'E-07',
    title: 'THE FINAL TRUTH',
    description: 'Exposed the relabeled daytime surveillance photo and Zurich EXIF data.',
    xpReward: 100,
    isUltimate: true,
  },
];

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

export function signProgressionState(solvedIds) {
  const cleanIds = Array.from(
    new Set(
      (Array.isArray(solvedIds) ? solvedIds : [])
        .map((id) => String(id).trim().toUpperCase())
        .filter((id) => ACHIEVEMENTS.some((a) => a.id === id))
    )
  ).sort();

  const payload = Buffer.from(
    JSON.stringify({ caseId: 'UF-047', solvedIds: cleanIds }),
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
    if (parsed?.caseId !== 'UF-047' || !Array.isArray(parsed.solvedIds)) {
      return [];
    }
    return parsed.solvedIds.filter((id) => ACHIEVEMENTS.some((a) => a.id === id));
  } catch {
    return [];
  }
}

export function buildProgressionSnapshot(solvedIds) {
  const cleanSet = new Set(
    (solvedIds || []).filter((id) => ACHIEVEMENTS.some((a) => a.id === id))
  );
  const completedCount = cleanSet.size;
  const xp = completedCount * 100;
  const maxXp = ACHIEVEMENTS.length * 100;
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
    totalCount: ACHIEVEMENTS.length,
    completionPct: Math.round((completedCount / ACHIEVEMENTS.length) * 100),
    solvedIds: Array.from(cleanSet).sort(),
    allSolved: completedCount === ACHIEVEMENTS.length,
    achievements: ACHIEVEMENTS.map((ach) => ({
      ...ach,
      unlocked: cleanSet.has(ach.id),
    })),
  };
}

export function evaluateFindings(findingsInput, existingProgressToken = null) {
  const key = loadAnswerKey();
  const deduped = new Map();

  if (Array.isArray(findingsInput)) {
    for (const entry of findingsInput) {
      if (!entry || typeof entry.evidenceId !== 'string') continue;
      deduped.set(entry.evidenceId.trim().toUpperCase(), {
        evidenceId: entry.evidenceId.trim().toUpperCase(),
        verdict: String(entry.verdict || '').toLowerCase(),
        explanation: String(entry.explanation || '').trim(),
      });
    }
  }

  const previouslySolved = new Set(verifyProgressionToken(existingProgressToken));
  const updatedSolved = new Set(previouslySolved);
  const newlyUnlockedIds = [];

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

    const idCorrect = sub.verdict === item.expectedVerdict;
    const normalizedExp = sub.explanation.toLowerCase();
    const matchedKeywords = item.keywords.filter((kw) =>
      normalizedExp.includes(kw.toLowerCase())
    );
    const expCorrect =
      idCorrect && sub.explanation.length >= 10 && matchedKeywords.length >= 1;

    const points = (idCorrect ? 10 : 0) + (expCorrect ? 5 : 0);
    totalScore += points;
    if (idCorrect) {
      correctCount += 1;
      if (!previouslySolved.has(item.id)) {
        updatedSolved.add(item.id);
        newlyUnlockedIds.push(item.id);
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
      points,
    });
  }

  const progression = buildProgressionSnapshot(Array.from(updatedSolved));
  const progressToken = signProgressionState(progression.solvedIds);
  const newlyUnlocked = ACHIEVEMENTS.filter((a) => newlyUnlockedIds.includes(a.id));

  return {
    caseId: key.caseId,
    totalScore,
    maxScore: key.maxScore,
    submittedCount: deduped.size,
    totalItems: key.items.length,
    correctCount,
    incorrectCount,
    completionPct: Math.round((deduped.size / key.items.length) * 100),
    breakdown,
    progression,
    newlyUnlocked,
    progressToken,
  };
}
