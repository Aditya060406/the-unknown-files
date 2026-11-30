import { useState } from 'react';
import { Shield, Users } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function TeamRegistrationModal({ onRegistered }) {
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = teamName.trim();
    if (cleanName.length < 2) {
      soundEngine.playAlert();
      setError('Enter a team name of at least 2 characters.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/teams/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamName: cleanName, members: members.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.teamToken) {
        soundEngine.playAlert();
        setError(data.error || 'Could not register team. Please try again.');
        setSubmitting(false);
        return;
      }
      soundEngine.playSuccess();
      onRegistered({ team: data.team, teamToken: data.teamToken });
    } catch {
      soundEngine.playAlert();
      setError('Connection failed. Check your network and try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="scrim">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Team registration"
        className="dialog max-w-md"
      >
        <div className="panel-head">
          <span className="flex items-center gap-2">
            <Shield className="h-4 w-4" strokeWidth={1.5} />
            <span>Investigator Team Check-In</span>
          </span>
          <span className="text-xs font-normal text-ink-3">Case UF-047</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="text-sm leading-relaxed text-ink-2">
            Register your team before entering the archive. Your inspection progress and report submission are recorded under your Team ID.
          </p>

          <div>
            <label htmlFor="team-name-input" className="field-label">
              Team Name
            </label>
            <input
              id="team-name-input"
              type="text"
              required
              maxLength={64}
              autoFocus
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Team Cipher"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="team-members-input" className="field-label">
              Team Members (Optional)
            </label>
            <div className="relative">
              <input
                id="team-members-input"
                type="text"
                maxLength={160}
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                placeholder="e.g. Aarav S., Diya K."
                className="input"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary !min-h-11 w-full"
          >
            <Users />
            <span>{submitting ? 'Registering team...' : 'Enter Investigation'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
