import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function OrganizerModal({
  isOpen,
  onClose,
  answerKey,
  onUnlockSuccess,
  revealMode,
  onToggleRevealMode,
}) {
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPasskey('');
      setError('');
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/organizer/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized) {
        soundEngine.playAlert();
        setError(data.error || 'The passkey is not correct.');
      } else {
        soundEngine.playSuccess();
        onUnlockSuccess(data.answerKey);
      }
    } catch {
      soundEngine.playAlert();
      setError('The server did not answer. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Organizer answer key" onClick={(e) => e.stopPropagation()} className="dialog max-w-4xl">
        <div className="panel-head">
          <h3>Organizer answer key</h3>
          <button type="button" onClick={onClose} aria-label="Close the organizer window" className="btn">
            <X />
          </button>
        </div>

        {!answerKey ? (
          <form onSubmit={handleUnlock} className="max-w-md space-y-4 p-4">
            <p className="text-sm leading-relaxed text-ink-2">
              The answer key stays on the server. Participant files do not contain it. Enter the organizer passkey.
            </p>
            <div>
              <label htmlFor="organizer-passkey" className="field-label">
                Organizer passkey
              </label>
              <input
                id="organizer-passkey"
                type="password"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                className="input"
              />
            </div>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Checking the passkey...' : 'Open the answer key'}
            </button>
          </form>
        ) : (
          <div className="space-y-4 p-4">
            <div className="note flex flex-wrap items-center justify-between gap-4">
              <p>
                {answerKey.scoringCriteria.identificationPoints} points for the verdict and{' '}
                {answerKey.scoringCriteria.explanationPoints} points for the explanation. Maximum: {answerKey.maxScore}. A new finding for the same item replaces the old finding.
              </p>
              <button type="button" onClick={() => onToggleRevealMode(!revealMode)} aria-pressed={revealMode} className="btn">
                {revealMode ? 'Hide answers from participants' : 'Show answers to participants'}
              </button>
            </div>

            {answerKey.items.map((item) => (
              <section key={item.id} className="panel overflow-hidden">
                <h4 className="panel-head">
                  <span className="flex items-center gap-2">
                    <span className="etag">{item.id}</span>
                    {item.title}
                  </span>
                  <span className="text-[13px] font-normal text-ink-3">
                    Verdict: {item.expectedVerdict} (15 points)
                  </span>
                </h4>
                <dl className="fields">
                  <div><dt>Location</dt><dd>{item.location}</dd></div>
                  <div><dt>Explanation</dt><dd>{item.explanation}</dd></div>
                  <div><dt>Why it is suspicious</dt><dd>{item.whySuspicious}</dd></div>
                </dl>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
