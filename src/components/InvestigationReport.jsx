import { useState } from 'react';
import { Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import { DEFAULT_PROGRESSION, MAX_MYSTERIES } from '../data/achievements';
import { soundEngine } from '../utils/soundEngine';

export default function InvestigationReport({
  findings,
  drafts,
  onChangeDraft,
  onSaveFinding,
  onDeleteFinding,
  evidenceId,
  onSelectEvidence,
  onBackToEvidence,
  progression = DEFAULT_PROGRESSION,
}) {
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const currentDraft = drafts[evidenceId] || findings[evidenceId];
  const verdict = currentDraft?.verdict || 'suspicious';
  const explanation = currentDraft?.explanation || '';

  const handleEvidenceChange = (newId) => {
    onSelectEvidence(newId);
    setStatusMessage('');
  };

  const loggedList = Object.values(findings).sort((a, b) =>
    a.evidenceId.localeCompare(b.evidenceId)
  );
  const reachedCap = !findings[evidenceId] && loggedList.length >= MAX_MYSTERIES;
  const solvedCapReached =
    !progression.solvedIds?.includes(evidenceId) &&
    (progression.solvedIds?.length || 0) >= MAX_MYSTERIES;
  const blockedByLimit = reachedCap || solvedCapReached;

  const handleSave = async (e) => {
    e.preventDefault();
    if (blockedByLimit) {
      soundEngine.playAlert();
      setStatusMessage(
        'You can report up to 3 mysteries. Remove an incorrect finding first to choose another.'
      );
      return;
    }
    if (explanation.trim().length < 10) {
      soundEngine.playAlert();
      setStatusMessage('The explanation needs at least 10 characters. Write what is incorrect and why.');
      return;
    }

    setSubmitting(true);
    setStatusMessage('Checking your finding with the server...');
    const result = await onSaveFinding({
      evidenceId,
      verdict,
      explanation: explanation.trim(),
      updatedAt: new Date().toISOString(),
    });
    setSubmitting(false);
    const answer = result?.breakdown?.find((row) => row.evidenceId === evidenceId);
    if (!answer) {
      soundEngine.playAlert();
      setStatusMessage('The server could not verify this finding. Your answer is saved locally; try again.');
      return;
    }
    soundEngine.playSuccess();
    setStatusMessage(answer.solved
      ? `Correct — ${evidenceId} is verified.`
      : `Not correct yet — ${evidenceId} did not pass all answer checks.`);
  }

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <h2>Report (Pick Any 3 of 7)</h2>
          <p>Report up to 3 mysteries individually. Each answer is checked by the server before it can count toward your badges.</p>
        </div>
        <p className="font-mono text-sm">
          Chosen: {Math.min(MAX_MYSTERIES, loggedList.length)} / {MAX_MYSTERIES} · Badges: {progression.completedCount}/3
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
                      onChangeDraft(evidenceId, { verdict: value, explanation });
                      setStatusMessage('');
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
                onChange={(e) => {
                  onChangeDraft(evidenceId, { verdict, explanation: e.target.value });
                  setStatusMessage('');
                }}
                aria-describedby="explanation-help"
                className="input"
              />
              <p id="explanation-help" className="mt-1 text-[13px] text-ink-3">
                Write the exact detail that is incorrect and why. The server requires at least 10 characters and a matching clue keyword.
              </p>
            </div>

            {statusMessage && <p role="status" className="note">{statusMessage}</p>}

            {blockedByLimit && (
              <p role="status" className="note !border-warn/50 !text-warn">
                Maximum 3 mysteries reached ({progression.completedCount}/3 verified). Remove an incorrect finding to choose another.
              </p>
            )}

            {findings[evidenceId]?.evaluation && onBackToEvidence && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBackToEvidence();
                }}
                className="btn"
              >
                Back to evidence
              </button>
            )}

            <button type="submit" disabled={blockedByLimit || submitting} className="btn btn-primary">
              {submitting ? 'Checking answer...' : `Report finding ${evidenceId}`}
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
              const isAnswerCorrect = entry.evaluation?.solved;
              return (
                <div key={entry.evidenceId} className="border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="etag">{entry.evidenceId}</span>
                    <span className="text-[13px] capitalize text-ink-2">{entry.verdict}</span>
                    <span className={`font-mono text-[11px] ${isAnswerCorrect ? 'text-ok' : 'text-warn'}`}>
                      {entry.evaluation ? (isAnswerCorrect ? 'Correct' : 'Not correct yet') : 'Not reported'}
                    </span>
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
        </section>
      </div>
    </div>
  );
}
