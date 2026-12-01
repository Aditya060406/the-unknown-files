import { useState } from 'react';
import { Crown, Shield, UserCheck, Users } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export default function TeamRegistrationModal({ onRegistered }) {
  const [mode, setMode] = useState('leader'); // 'leader' | 'member'
  const [teamName, setTeamName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [member2Name, setMember2Name] = useState('');
  const [member3Name, setMember3Name] = useState('');
  const [memberLoginName, setMemberLoginName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleModeSwitch = (nextMode) => {
    soundEngine.playClick();
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === 'leader') {
      if (teamName.trim().length < 2) {
        soundEngine.playAlert();
        setError('Enter a team name of at least 2 characters.');
        return;
      }
      if (leaderName.trim().length < 2) {
        soundEngine.playAlert();
        setError('Enter the Team Leader name (at least 2 characters).');
        return;
      }
      if (member2Name.trim() && member2Name.trim().length < 2) {
        soundEngine.playAlert();
        setError('Member 2 name must be at least 2 characters.');
        return;
      }
      if (member3Name.trim() && member3Name.trim().length < 2) {
        soundEngine.playAlert();
        setError('Member 3 name must be at least 2 characters.');
        return;
      }
    } else {
      if (teamCode.trim().length < 2) {
        soundEngine.playAlert();
        setError('Enter the Team ID (e.g. UF047-XXXXX) or exact Team Name from your leader.');
        return;
      }
      if (memberLoginName.trim().length < 2) {
        soundEngine.playAlert();
        setError('Enter your registered member name (at least 2 characters).');
        return;
      }
    }

    setError('');
    setSubmitting(true);
    try {
      const extraMembers = [member2Name.trim(), member3Name.trim()].filter(Boolean);
      const payload =
        mode === 'leader'
          ? {
              mode: 'leader',
              teamName: teamName.trim(),
              memberName: leaderName.trim(),
              memberList: extraMembers,
            }
          : {
              mode: 'member',
              teamCode: teamCode.trim(),
              memberName: memberLoginName.trim(),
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
          name: mode === 'leader' ? leaderName.trim() : memberLoginName.trim(),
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
          <span className="text-xs font-normal text-ink-3">Max 3 / Team</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Mode Switcher: Leader vs Member */}
          <div className="grid grid-cols-2 gap-2 rounded border border-line bg-sunken p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('leader')}
              className={`flex items-center justify-center gap-1.5 rounded px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                mode === 'leader'
                  ? 'border border-accent/40 bg-accent/15 font-semibold text-accent'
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
                  ? 'border border-accent/40 bg-accent/15 font-semibold text-accent'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Register Member</span>
            </button>
          </div>

          <p className="text-xs leading-relaxed text-ink-2">
            {mode === 'leader'
              ? 'Team size is max 3 (1 Leader + up to 2 Members). The Leader must register the whole team here before members can sign in.'
              : 'Enter the Team ID or exact Team Name and your exact name registered by your Leader. All badges and levels sync across the team.'}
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
                  Member 1 · Team Leader (Required)
                </label>
                <input
                  id="leader-name-input"
                  type="text"
                  required
                  maxLength={48}
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                  placeholder="e.g. Aditya"
                  className="input"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="member2-input" className="field-label">
                    Member 2 (Optional)
                  </label>
                  <input
                    id="member2-input"
                    type="text"
                    maxLength={48}
                    value={member2Name}
                    onChange={(e) => setMember2Name(e.target.value)}
                    placeholder="e.g. Rohan"
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="member3-input" className="field-label">
                    Member 3 (Optional)
                  </label>
                  <input
                    id="member3-input"
                    type="text"
                    maxLength={48}
                    value={member3Name}
                    onChange={(e) => setMember3Name(e.target.value)}
                    placeholder="e.g. Diya"
                    className="input"
                  />
                </div>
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
                  Your Name (Registered by Leader)
                </label>
                <input
                  id="member-name-input"
                  type="text"
                  required
                  maxLength={48}
                  value={memberLoginName}
                  onChange={(e) => setMemberLoginName(e.target.value)}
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
                  ? 'Registering full team...'
                  : 'Verifying member...'
                : mode === 'leader'
                ? 'Register Full Team & Enter'
                : 'Sign In as Member'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
