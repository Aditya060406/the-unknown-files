import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Edit3,
  FileCheck2,
  RotateCcw,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';

export default function InvestigationReport({
  findings,
  onSaveFinding,
  onDeleteFinding,
  preselectedId,
  onClearPreselected,
  evaluationResult,
  onFinalSubmit,
  onResetReport,
  onBackToOverview,
  organizerRevealMode,
  organizerAnswerKey,
}) {
  const [evidenceId, setEvidenceId] = useState(preselectedId || 'E-01');
  const [verdict, setVerdict] = useState('suspicious');
  const [explanation, setExplanation] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submittingFinal, setSubmittingFinal] = useState(false);

  useEffect(() => {
    if (preselectedId) {
      setEvidenceId(preselectedId);
      const existing = findings[preselectedId];
      if (existing) {
        setVerdict(existing.verdict);
        setExplanation(existing.explanation);
      } else {
        setVerdict('suspicious');
        setExplanation('');
      }
      onClearPreselected?.();
    }
  }, [preselectedId, findings, onClearPreselected]);

  const handleEvidenceChange = (newId) => {
    setEvidenceId(newId);
    const existing = findings[newId];
    if (existing) {
      setVerdict(existing.verdict);
      setExplanation(existing.explanation);
    } else {
      setVerdict('suspicious');
      setExplanation('');
    }
    setStatusMessage('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (explanation.trim().length < 8) {
      soundEngine.playAlert();
      setStatusMessage('Please provide a clear investigative explanation (at least 8 characters).');
      return;
    }

    soundEngine.playSuccess();
    onSaveFinding({
      evidenceId,
      verdict,
      explanation: explanation.trim(),
      updatedAt: new Date().toISOString(),
    });
    setStatusMessage(`Finding saved for ${evidenceId}. You may edit or add more findings before final submission.`);
  };

  const handleFinalSubmit = async () => {
    const entries = Object.values(findings);
    if (entries.length === 0) {
      soundEngine.playAlert();
      setStatusMessage('Log at least one finding before submitting the final investigation report.');
      return;
    }

    setSubmittingFinal(true);
    soundEngine.playTransition();
    await onFinalSubmit();
    setSubmittingFinal(false);
  };

  const loggedList = Object.values(findings).sort((a, b) =>
    a.evidenceId.localeCompare(b.evidenceId)
  );

  // FINAL SCREEN after final submission
  if (evaluationResult) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-3xl space-y-6"
      >
        <div className="sovereign-panel relative overflow-hidden rounded-2xl p-8 text-center">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: "url('/assets/dimensional-portal.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/95" />
          <div className="relative z-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/60 bg-emerald-950/70 shadow-[0_0_28px_rgba(16,185,129,0.25)]">
              <Award className="h-8 w-8 text-emerald-400" />
            </div>

            <p className="mt-4 font-mono-tech text-xs tracking-[0.26em] text-emerald-400">
              CASE UF-047 // CLASSIFIED MISSION COMPLETION
            </p>
            <h2 className="metallic-text mt-2 font-display text-3xl font-bold tracking-wide sm:text-4xl">
              INVESTIGATION COMPLETED
            </h2>
            <p className="mt-3 font-mono-tech text-sm italic text-slate-300">
              "Every detail tells a story. Every inconsistency reveals a clue."
            </p>

          {/* Score Telemetry */}
          <div className="mt-8 grid gap-4 sm:grid-cols-4 font-mono-tech">
            <div className="rounded-xl border border-slate-800 bg-black/60 p-4">
              <span className="text-[10px] text-slate-500">TOTAL SCORE</span>
              <p className="mt-1 text-2xl font-bold text-white">
                {evaluationResult.totalScore}{' '}
                <span className="text-xs text-slate-500">/ {evaluationResult.maxScore}</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-black/60 p-4">
              <span className="text-[10px] text-slate-500">FINDINGS SUBMITTED</span>
              <p className="mt-1 text-2xl font-bold text-cyan-400">
                {evaluationResult.submittedCount}{' '}
                <span className="text-xs text-slate-500">/ {evaluationResult.totalItems}</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-black/60 p-4">
              <span className="text-[10px] text-slate-500">CORRECT FINDINGS</span>
              <p className="mt-1 text-2xl font-bold text-emerald-400">
                {evaluationResult.correctCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-black/60 p-4">
              <span className="text-[10px] text-slate-500">INCORRECT</span>
              <p className="mt-1 text-2xl font-bold text-red-400">
                {evaluationResult.incorrectCount}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-800 bg-black/50 p-4 text-left font-mono-tech text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span>INVESTIGATION COMPLETION</span>
              <span className="text-emerald-400">{evaluationResult.completionPct}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-emerald-400"
                style={{ width: `${evaluationResult.completionPct}%` }}
              />
            </div>
          </div>

          {!organizerRevealMode && (
            <p className="mt-5 font-mono-tech text-xs text-slate-400">
              Answer explanations remain sealed for Round 01 fairness unless unlocked by an organizer.
            </p>
          )}

          {/* Only visible when Organizer explicitly enables Reveal Mode */}
          {organizerRevealMode && organizerAnswerKey && (
            <div className="mt-6 space-y-3 text-left">
              <h3 className="font-mono-tech text-xs font-bold tracking-widest text-amber-400">
                ORGANIZER REVEAL MODE ENABLED — OFFICIAL EXPLANATIONS
              </h3>
              {organizerAnswerKey.items.map((item) => {
                const row = evaluationResult.breakdown.find(
                  (b) => b.evidenceId === item.id
                );
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-black/70 p-4 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono-tech">
                      <span className="font-bold text-white">
                        {item.id} · {item.title}
                      </span>
                      <span className="text-emerald-400">
                        {row ? `${row.points} / 15 pts` : '0 / 15 pts'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-300">{item.explanation}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {onBackToOverview && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBackToOverview();
                }}
                className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-5 py-2.5 font-mono-tech text-xs text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                <span>← Back to Overview</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onResetReport();
              }}
              className="inline-flex items-center gap-2 rounded-md border border-emerald-700/60 bg-emerald-950/50 px-5 py-2.5 font-mono-tech text-xs text-emerald-200 hover:border-emerald-500/80 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Revise &amp; Resubmit Findings</span>
            </button>
          </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-wider text-slate-400">
            Case UF-047 · Official Findings Submission
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Investigation Report
          </h2>
        </div>
        <div className="rounded-lg border border-slate-800 bg-black/60 px-4 py-2 font-mono-tech text-xs text-slate-300">
          LOGGED: <span className="font-bold text-emerald-400">{loggedList.length}</span> /{' '}
          {EVIDENCE_ITEMS.length}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Submission Form */}
        <form
          onSubmit={handleSave}
          className="intel-panel space-y-5 rounded-2xl p-6 lg:col-span-7"
        >
          <div>
            <label
              htmlFor="evidence-select"
              className="block font-mono-tech text-xs uppercase tracking-wider text-slate-400"
            >
              1. Select Evidence ID
            </label>
            <select
              id="evidence-select"
              value={evidenceId}
              onChange={(e) => handleEvidenceChange(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-black/80 px-3.5 py-2.5 font-mono-tech text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              {EVIDENCE_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} — {item.title} {findings[item.id] ? '(Logged)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block font-mono-tech text-xs uppercase tracking-wider text-slate-400">
              2. Classification Verdict
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setVerdict('suspicious');
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 font-mono-tech text-xs font-semibold transition cursor-pointer ${
                  verdict === 'suspicious'
                    ? 'border-red-500 bg-red-950/60 text-red-200'
                    : 'border-slate-800 bg-black/50 text-slate-400 hover:border-slate-600'
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                <span>SUSPICIOUS</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setVerdict('legitimate');
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 font-mono-tech text-xs font-semibold transition cursor-pointer ${
                  verdict === 'legitimate'
                    ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                    : 'border-slate-800 bg-black/50 text-slate-400 hover:border-slate-600'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>LEGITIMATE</span>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="finding-explanation"
              className="block font-mono-tech text-xs uppercase tracking-wider text-slate-400"
            >
              3. Forensic Explanation (What &amp; Why)
            </label>
            <textarea
              id="finding-explanation"
              rows={5}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Describe the exact detail, mismatch, URL, timestamp, or inconsistency you observed..."
              className="mt-2 w-full rounded-lg border border-slate-700 bg-black/80 p-3.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {statusMessage && (
            <div className="rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 font-mono-tech text-xs text-emerald-300">
              {statusMessage}
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600/60 bg-emerald-950/60 px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.16em] text-emerald-100 transition hover:bg-emerald-900/70 cursor-pointer"
          >
            <FileCheck2 className="h-4 w-4" />
            <span>{findings[evidenceId] ? `UPDATE FINDING (${evidenceId})` : `SAVE FINDING (${evidenceId})`}</span>
          </button>
        </form>

        {/* Right Side: Drafted Findings & Final Lock */}
        <div className="intel-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <h3 className="font-mono-tech text-xs font-semibold tracking-[0.2em] text-slate-300">
              DRAFTED FINDINGS QUEUE
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Review or edit any logged entry before sealing your final report.
            </p>

            <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {loggedList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center font-mono-tech text-xs text-slate-500">
                  No findings logged yet. Inspect evidence items and record your analysis.
                </div>
              ) : (
                loggedList.map((entry) => (
                  <div
                    key={entry.evidenceId}
                    className="rounded-xl border border-slate-800 bg-black/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono-tech text-xs">
                        <span className="font-bold text-white">{entry.evidenceId}</span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] uppercase ${
                            entry.verdict === 'suspicious'
                              ? 'bg-red-950/70 text-red-300'
                              : 'bg-emerald-950/70 text-emerald-300'
                          }`}
                        >
                          {entry.verdict}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEvidenceChange(entry.evidenceId)}
                          title="Edit finding"
                          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onDeleteFinding(entry.evidenceId);
                          }}
                          title="Remove finding"
                          className="rounded p-1 text-slate-400 hover:bg-red-950 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-slate-300">
                      {entry.explanation}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-5">
            <button
              type="button"
              disabled={submittingFinal || loggedList.length === 0}
              onClick={handleFinalSubmit}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/70 bg-red-600/25 px-5 py-3.5 font-mono-tech text-xs font-bold tracking-[0.18em] text-white transition hover:bg-red-600/40 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>
                {submittingFinal
                  ? 'EVALUATING CASE REPORT...'
                  : 'SUBMIT FINAL INVESTIGATION REPORT'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
