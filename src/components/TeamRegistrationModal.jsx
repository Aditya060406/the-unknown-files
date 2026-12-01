import { useState } from 'react';
import { Crown, Shield, UserCheck, Users } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function TeamRegistrationModal({ onRegistered }) {
  const [mode, setMode] = useState('leader'); // 'leader' | 'member'
  const [teamName, setTeamName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [memberName, setMemberName] = useState('');
  const [extraMembers, setExtraMembers] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleModeSwitch = (nextMode) => {
    soundEngine.playClick();
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanMember = memberName.trim();
    if (cleanMember.length < 2) {
      soundEngine.playAlert();
      setError('Enter your name (at least 2 characters).');
      return;
    }

    if (mode === 'leader' && teamName.trim().length < 2) {
      soundEngine.playAlert();
      setError('Enter a team name of at least 2 characters.');
      return;
    }

    if (mode === 'member' && teamCode.trim().length < 2) {
      soundEngine.playAlert();
      setError('Enter the Team ID (e.g. UF047-XXXXX) or exact Team Name from your leader.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const payload =
        mode === 'leader'
          ? {
              mode: 'leader',
              teamName: teamName.trim(),
              memberName: cleanMember,
              members: extraMembers.trim(),
            }
          : {
              mode: 'member',
              teamCode: teamCode.trim(),
              memberName: cleanMember,
            };

      const res = await fetch('/api/teams/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.teamToken) {
        soundEngine.playAlert();
        setError(data.error || 'Could not complete registration. Please try again.');
        setSubmitting(false);
        return;
      }
      soundEngine.playSuccess();
      onRegistered({
        team: data.team,
        member: data.member || {
          name: cleanMember,
          role: mode,
        },
        teamToken: data.teamToken,
        progression: data.progression,
        progressToken: data.progressToken,
      });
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
            <span>Investigator Check-In</span>
          </span>
          <span className="text-xs font-normal text-ink-3">Case UF-047</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Mode Switcher: Leader vs Member */}
          <div className="grid grid-cols-2 gap-2 rounded border border-line bg-sunken p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('leader')}
              className={`flex items-center justify-center gap-1.5 rounded px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'leader'
                  ? 'bg-accent/15 font-semibold text-accent border border-accent/40'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              <span>Register Leader</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('member')}
              className={`flex items-center justify-center gap-1.5 rounded px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'member'
                  ? 'bg-accent/15 font-semibold text-accent border border-accent/40'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Register Member</span>
            </button>
          </div>

          <p className="text-sm leading-relaxed text-ink-2">
            {mode === 'leader'
              ? 'Create your team and share the generated Team ID with teammates so everyone syncs badges and rank together.'
              : 'Join an existing team created by your Leader. All solved badges and levels sync across your whole team.'}
          </p>

          {mode === 'leader' ? (
            <>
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
                <label htmlFor="leader-name-input" className="field-label">
                  Your Name (Leader)
                </label>
                <input
                  id="leader-name-input"
                  type="text"
                  required
                  maxLength={48}
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Aditya"
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="team-members-input" className="field-label">
                  Other Member Names (Optional)
                </label>
                <input
                  id="team-members-input"
                  type="text"
                  maxLength={160}
                  value={extraMembers}
                  onChange={(e) => setExtraMembers(e.target.value)}
                  placeholder="e.g. Aarav, Diya"
                  className="input"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor="team-code-input" className="field-label">
                  Team ID or Exact Team Name
                </label>
                <input
                  id="team-code-input"
                  type="text"
                  required
                  maxLength={64}
                  autoFocus
                  value={teamCode}
                  onChange={(e) => setTeamCode(e.target.value)}
                  placeholder="e.g. UF047-5E90D or Team Cipher"
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="member-name-input" className="field-label">
                  Your Name (Member)
                </label>
                <input
                  id="member-name-input"
                  type="text"
                  required
                  maxLength={48}
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Rohan"
                  className="input"
                />
              </div>
            </>
          )}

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
            <span>
              {submitting
                ? mode === 'leader'
                  ? 'Creating team...'
                  : 'Joining team...'
                : mode === 'leader'
                ? 'Register as Leader & Enter'
                : 'Join as Member & Enter'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
