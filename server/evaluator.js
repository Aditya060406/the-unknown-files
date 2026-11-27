import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANSWER_KEY_PATH = path.resolve(__dirname, 'answerKey.json');

export function loadAnswerKey() {
  const raw = fs.readFileSync(ANSWER_KEY_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function getOrganizerPasskey() {
  return process.env.ORGANIZER_PASSKEY || 'UF047-DIV-ADMIN';
}

export function evaluateFindings(findingsInput) {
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
    if (idCorrect) correctCount += 1;
    else incorrectCount += 1;

    breakdown.push({
      evidenceId: item.id,
      submitted: true,
      verdict: sub.verdict,
      identificationCorrect: idCorrect,
      explanationCorrect: expCorrect,
      points,
    });
  }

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
  };
}
