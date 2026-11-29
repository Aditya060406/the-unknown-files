import { useEffect, useState } from 'react';
import { Pencil, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import { DEFAULT_PROGRESSION } from '../data/achievements';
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
  progression = DEFAULT_PROGRESSION,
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
      setStatusMessage('The explanation is too short. Write what is incorrect and why.');
      return;
    }

    soundEngine.playSuccess();
    onSaveFinding({
      evidenceId,
      verdict,
      explanation: explanation.trim(),
      updatedAt: new Date().toISOString(),
    });
    setStatusMessage(`Finding for ${evidenceId} saved. You can change it until you send the report.`);
  };

  const handleFinalSubmit = async () => {
    const entries = Object.values(findings);
    if (entries.length === 0) {
      soundEngine.playAlert();
      setStatusMessage('Record one or more findings before you send the report.');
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

  if (evaluationResult) {
    const rows = [
      ['Total score', `${evaluationResult.totalScore} of ${evaluationResult.maxScore}`],
      ['Findings sent', `${evaluationResult.submittedCount} of ${evaluationResult.totalItems}`],
      ['Correct verdicts', evaluationResult.correctCount],
      ['Incorrect verdicts', evaluationResult.incorrectCount],
      ['Items reported', `${evaluationResult.completionPct}%`],
      ['Investigator rank', `Level ${progression.level} · ${progression.rank}`],
      ['Total XP', `${progression.xp} of ${progression.maxXp} XP`],
    ];

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="panel overflow-hidden">
          <img src="/assets/dimensional-portal.jpg" alt="" className="h-40 w-full object-cover" />
          <div className="border-y border-line p-4">
            <h2 className="text-2xl font-semibold">Report received</h2>
            <p className="mt-1 text-sm text-ink-3">Case UF-047. This is your result.</p>
          </div>
          <dl className="fields">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {!organizerRevealMode && (
          <p className="note">The correct answers stay hidden until the organizer shows them.</p>
        )}

        {organizerRevealMode && organizerAnswerKey && (
          <section className="panel overflow-hidden">
            <h3 className="panel-head">Correct explanations (shown by the organizer)</h3>
            {organizerAnswerKey.items.map((item) => {
              const row = evaluationResult.breakdown.find((b) => b.evidenceId === item.id);
              return (
                <div key={item.id} className="border-b border-line p-4 last:border-b-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <span className="etag">{item.id}</span>
                      {item.title}
                    </span>
                    <span className="font-mono text-xs text-ink-3">{row ? row.points : 0} of 15 points</span>
                  </div>
                  <p className="mt-2 text-sm text-ink-2">{item.explanation}</p>
                </div>
              );
            })}
          </section>
        )}

        <div className="flex flex-wrap gap-2">
          {onBackToOverview && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToOverview();
              }}
              className="btn"
            >
              Return to the Overview
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onResetReport();
            }}
            className="btn btn-primary"
          >
            Change findings and send again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <h2>Report</h2>
          <p>Record your findings. Then send the final report.</p>
        </div>
        <p>
          Findings: {loggedList.length} of {EVIDENCE_ITEMS.length}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form onSubmit={handleSave} className="panel overflow-hidden lg:col-span-7">
          <h3 className="panel-head">New finding</h3>
          <div className="space-y-4 p-4">
            <div>
              <label htmlFor="evidence-select" className="field-label">Evidence item</label>
              <select
                id="evidence-select"
                value={evidenceId}
                onChange={(e) => handleEvidenceChange(e.target.value)}
                className="input"
              >
                {EVIDENCE_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code}: {item.title} {findings[item.id] ? '(recorded)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div role="group" aria-label="Verdict">
              <span className="field-label">Verdict</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['suspicious', 'Suspicious'],
                  ['legitimate', 'Legitimate'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={verdict === value}
                    onClick={() => {
                      soundEngine.playClick();
                      setVerdict(value);
                    }}
                    className={`btn !min-h-10 ${verdict === value ? 'btn-primary' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="finding-explanation" className="field-label">Explanation</label>
              <textarea
                id="finding-explanation"
                rows={5}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                aria-describedby="explanation-help"
                className="input"
              />
              <p id="explanation-help" className="mt-1 text-[13px] text-ink-3">
                Write the exact detail that is incorrect and why. To get explanation points, use 10 or more characters.
              </p>
            </div>

            {statusMessage && <p role="status" className="note">{statusMessage}</p>}

            <button type="submit" className="btn btn-primary">
              {findings[evidenceId] ? `Update finding ${evidenceId}` : `Save finding ${evidenceId}`}
            </button>
          </div>
        </form>

        <section className="panel overflow-hidden lg:col-span-5">
          <h3 className="panel-head">Saved findings</h3>
          {loggedList.length === 0 ? (
            <p className="p-4 text-sm text-ink-3">No findings yet. Examine an item, then record your result.</p>
          ) : (
            loggedList.map((entry) => {
              const isSolved = progression.solvedIds?.includes(entry.evidenceId);
              return (
                <div key={entry.evidenceId} className="border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="etag">{entry.evidenceId}</span>
                    <span className="text-[13px] capitalize text-ink-2">{entry.verdict}</span>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-ok">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        +100 XP
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEvidenceChange(entry.evidenceId)}
                      aria-label={`Edit finding ${entry.evidenceId}`}
                      className="btn btn-quiet ml-auto"
                    >
                      <Pencil />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onDeleteFinding(entry.evidenceId);
                      }}
                      aria-label={`Remove finding ${entry.evidenceId}`}
                      className="btn btn-quiet"
                    >
                      <Trash2 />
                    </button>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-2">{entry.explanation}</p>
                </div>
              );
            })
          )}
          <div className="p-4">
            <button
              type="button"
              disabled={submittingFinal || loggedList.length === 0}
              onClick={handleFinalSubmit}
              className="btn btn-primary !min-h-10 w-full"
            >
              <Send />
              <span>{submittingFinal ? 'Checking the report...' : 'Send the final report'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
