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

const COMPARISON = /\b(?:instead|rather than|unlike|whereas|but|however|although|contradicts?|contradiction between|conflicts? with|is inconsistent|is a discrepancy|mismatches|does not match|doesn'?t match|not matching|different from|is different|differs? from|not the same|not the|isn'?t the|not from|is not an?|(?:is|was|were|has been) (?:changed|altered|modified|replaced|wrong|false|fake|forged|invalid|impossible)|changed (?:from|to)|replaces?|substitut\w*|swap\w*|impossible date|invalid date|doesn'?t exist|does not exist|not exist|not possible|not real|not valid|not known|not a real|is expired|has expired|was expired|expired (?:in|on|since|before)|is self[\s-]?signed|uses unencrypted|is unencrypted|is not encrypted|not secure|insecure|not https|plain http|versus|vs)\b/i;
const TIMELINE_COMPARISON = /\b(?:join\w*|work\w*|start\w*)\b.{0,80}\bbefore\b.{0,80}\b(?:graduat\w*|degree|doctor\w*|study|studies|research|2041)\b/i;

const DISCREPANCY_CLUES = {
  'E-01': [
    /\b(?:domain|url|address|link|portal|gateway|heli0s|heliosvanguard)\b/i,
    /\b(?:heli0s|zero|digit|number|0|hyphen|dash|typo\w*|look[\s-]?alike|spoof\w*|impersonat\w*)\b/i,
  ],
  'E-02': [
    /\b(?:company|organization|organisation|identity|charter|registry|registration|legal|name|founded|founding|year|headquarters|location|address|hq|hv-88412)\b/i,
    /\b(?:civic|defen[cs]e|biometric\w*|holdings|infrastructure|hv-88412(?:-[nx])?|2034|2029|geneva|zurich)\b/i,
  ],
  'E-03': [
    /\b(?:thorne|julian|badge|date|feb\w*|timeline|graduat\w*|work\w*|join\w*|study|studies|research|node|blacksite)\b/i,
    /\b(?:2049-02-30|02-30|feb(?:ruary)?\s+30(?:th)?|30(?:th)?\s+(?:of\s+)?feb(?:ruary)?|2035|2041|blacksite)\b/i,
  ],
  'E-04': [
    /\b(?:bulletin|news|public|statement|report|claim\w*|said|says)\b/i,
    /\b(?:downtime|external|traffic|connection\w*|203\.0\.113\.43|intrusion|attack|malware|breach|isolation|isolat\w*|wipe\w*|wiped|14:39|16:12)\b/i,
  ],
  'E-05': [
    /\b(?:link|url|address|download|audit|document|pdf|server|domain|origin|http|https|cdn[\s-]?relay|node88)\b/i,
    /\b(?:http|unencrypted|encrypt\w*|cdn[\s-]?relay|node88|\.net\b|external|third[\s-]?party|raw|export|dump|different domain|outside)\b/i,
  ],
  'E-06': [
    /\b(?:certificate|cert|ssl|tls|seal|security|trustvault|localhost|sha[\s-]?1)\b/i,
    /\b(?:expired|expir\w*|2047|2054|self[\s-]?signed|localhost|sha[\s-]?1|untrusted|unverified)\b/i,
  ],
  'E-07': [
    /\b(?:photo|image|picture|camera|file|metadata|exif|caption|claim|shift|clock)\b/i,
    /\b(?:daylight|sunlight|daytime|midday|noon|night|shadow\w*|11:40|11:42|23:15|2046|2049|zurich|geneva)\b/i,
  ],
};

function explainsDiscrepancy(evidenceId, explanation) {
  const clues = DISCREPANCY_CLUES[evidenceId];
  const describesDifference =
    COMPARISON.test(explanation) ||
    (evidenceId === 'E-03' && TIMELINE_COMPARISON.test(explanation));
  return Boolean(clues && describesDifference && clues.every((clue) => clue.test(explanation)));
}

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
      idCorrect &&
      sub.explanation.length >= 10 &&
      matchedKeywords.length >= 1 &&
      explainsDiscrepancy(item.id, sub.explanation);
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
