import { useState } from 'react';
import { Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import { DEFAULT_PROGRESSION, MAX_MYSTERIES } from '../data/achievements';
import { soundEngine } from '../utils/soundEngine';

export default function InvestigationReport({
  findings,
  teamFindings = null,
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
  const isVerified = progression.solvedIds?.includes(evidenceId);
  const displayedFindings = teamFindings === null ? findings : {
    ...Object.fromEntries(Object.entries(findings).filter(([, entry]) => !entry.evaluation && !entry.submissionId)),
    ...Object.fromEntries(Object.entries(teamFindings).map(([id, shared]) => {
      const local = findings[id];
      const isSameSubmission = local && (
        shared.submissionId ? local.submissionId === shared.submissionId : !local.submissionId
      );
      return [id, {
        ...shared,
        verdict: shared.verdict || (isSameSubmission ? local.verdict : ''),
        explanation: isSameSubmission ? local.explanation : '',
        evaluation: { solved: shared.solved },
      }];
    })),
  };
  const verifiedFinding = displayedFindings[evidenceId]?.evaluation?.solved
    ? displayedFindings[evidenceId]
    : null;
  const currentDraft = isVerified ? verifiedFinding : drafts[evidenceId] || displayedFindings[evidenceId];
  const verdict = currentDraft?.verdict || 'suspicious';
  const explanation = currentDraft?.explanation || '';

  const handleEvidenceChange = (newId) => {
    onSelectEvidence(newId);
    setStatusMessage('');
  };

  const loggedList = Object.values(displayedFindings).sort((a, b) =>
    a.evidenceId.localeCompare(b.evidenceId)
  );
  const reachedCap = !displayedFindings[evidenceId] && loggedList.length >= MAX_MYSTERIES;
  const solvedCapReached =
    !progression.solvedIds?.includes(evidenceId) &&
    (progression.solvedIds?.length || 0) >= MAX_MYSTERIES;
  const blockedByLimit = reachedCap || solvedCapReached;

  const handleSave = async (e) => {
    e.preventDefault();
    if (isVerified || submitting) return;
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
      : result.progression?.solvedIds?.includes(evidenceId)
      ? `${evidenceId} was already verified by your team.`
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
                disabled={submitting}
                className="input"
              >
                {EVIDENCE_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code}: {item.title} {displayedFindings[item.id] ? '(recorded)' : ''}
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
                    aria-pressed={(!isVerified || Boolean(verifiedFinding)) && verdict === value}
                    disabled={isVerified || submitting}
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeDraft(evidenceId, { verdict: value, explanation });
                      setStatusMessage('');
                    }}
                    className={`btn !min-h-10 ${(!isVerified || verifiedFinding) && verdict === value ? 'btn-primary' : ''}`}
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
                disabled={isVerified || submitting}
                onChange={(e) => {
                  onChangeDraft(evidenceId, { verdict, explanation: e.target.value });
                  setStatusMessage('');
                }}
                aria-describedby="explanation-help"
                className="input"
              />
              <p id="explanation-help" className="mt-1 text-[13px] text-ink-3">
                Explain the specific discrepancy and why it is incorrect; copying the record or listing a clue alone is not enough. Use at least 10 characters.
              </p>
            </div>

            {statusMessage && !isVerified && <p role="status" className="note">{statusMessage}</p>}

            {isVerified && (
              <p role="status" className="note">
                This finding is verified and locked.
                {!verifiedFinding?.explanation && ' The verified answer is not available on this device.'}
              </p>
            )}

            {blockedByLimit && (
              <p role="status" className="note !border-warn/50 !text-warn">
                Maximum 3 mysteries reached ({progression.completedCount}/3 verified). Remove an incorrect finding to choose another.
              </p>
            )}

            {(isVerified || displayedFindings[evidenceId]?.evaluation) && onBackToEvidence && (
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

            <button type="submit" disabled={isVerified || blockedByLimit || submitting} className="btn btn-primary">
              {isVerified ? 'Finding verified' : submitting ? 'Checking answer...' : `Report finding ${evidenceId}`}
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
              const isAnswerCorrect = isSolved || entry.evaluation?.solved;
              return (
                <div key={entry.evidenceId} className="border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="etag">{entry.evidenceId}</span>
                    <span className="text-[13px] capitalize text-ink-2">
                      {entry.verdict || (isSolved ? 'Verified by team' : '')}
                    </span>
                    <span className={`font-mono text-[11px] ${isAnswerCorrect ? 'text-ok' : 'text-warn'}`}>
                      {isAnswerCorrect ? 'Correct' : entry.evaluation ? 'Not correct yet' : 'Not reported'}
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
                      disabled={submitting}
                      aria-label={`${isSolved ? 'View' : 'Edit'} finding ${entry.evidenceId}`}
                      className="btn btn-quiet ml-auto"
                    >
                      <Pencil />
                    </button>
                    {!isSolved && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          soundEngine.playClick();
                          setSubmitting(true);
                          const removed = await onDeleteFinding(entry.evidenceId);
                          setSubmitting(false);
                          if (!removed) setStatusMessage('Could not remove the finding. Please try again.');
                        }}
                        aria-label={`Remove finding ${entry.evidenceId}`}
                        className="btn btn-quiet"
                      >
                        <Trash2 />
                      </button>
                    )}
                  </div>
                  {entry.submittedBy && entry.submittedAt && (
                    <p className="mt-1 text-xs text-ink-3">
                      Submitted by {entry.submittedBy} ·{' '}
                      <time dateTime={entry.submittedAt}>{new Date(entry.submittedAt).toLocaleString()}</time>
                    </p>
                  )}
                  {teamFindings?.[entry.evidenceId] && !entry.submittedAt && (
                    <p className="mt-1 text-xs text-ink-3">Submitter and time unavailable for this older finding.</p>
                  )}
                  {entry.explanation && (!isSolved || entry.evaluation?.solved) && (
                    <p className="mt-1 line-clamp-2 text-sm text-ink-2">{entry.explanation}</p>
                  )}
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
