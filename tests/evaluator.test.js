import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { evaluateFindings } from '../server/evaluator.js';
import { EVIDENCE_ITEMS } from '../src/data/caseData.js';

const answers = {
  'E-01': [
    'The portal domain uses a zero instead of the letter o.',
    'The link uses heli0s-vanguard.org rather than the official heliosvanguard.org.',
  ],
  'E-02': [
    'The charter says 2034, but the company website says 2029.',
    'The headquarters changed from Geneva to Zurich in the company record.',
  ],
  'E-03': [
    'February 30 is not a real badge issue date.',
    'Thorne joined in 2035 before graduating in 2041.',
  ],
  'E-04': [
    'The bulletin says no external connections, but the log records an intrusion.',
    'The news report contradicts the malware alert in the system log.',
  ],
  'E-05': [
    'The audit download uses plain HTTP, not HTTPS.',
    'The download goes to the external cdn-relay domain instead of the official site.',
  ],
  'E-06': [
    'The certificate expired in 2047, but the seal claims it is valid until 2054.',
    'The certificate is self-signed instead of being issued by TrustVault.',
  ],
  'E-07': [
    'The photo claims a night shift, but the image shows daylight.',
    'The photo metadata says Zurich in 2046 instead of Geneva in 2049.',
  ],
};

function evaluate(evidenceId, explanation, verdict = 'suspicious', progressToken) {
  return evaluateFindings([{ evidenceId, verdict, explanation }], progressToken);
}

for (const item of EVIDENCE_ITEMS) {
  test(`${item.id}: copied evidence and unrelated text do not solve the finding`, () => {
    const rawRecord = [
      item.title,
      item.shortDesc,
      item.inspectionHint,
      JSON.stringify(item.artifactData, null, 2),
    ].join('\n');
    for (const explanation of [rawRecord, `This record has the word ${item.id} but is incorrect.`]) {
      const result = evaluate(item.id, explanation);
      assert.equal(result.progression.completedCount, 0);
      assert.equal(result.newlyUnlocked.length, 0);
      assert.equal(result.breakdown.find((row) => row.evidenceId === item.id).explanationCorrect, false);
    }
  });

  test(`${item.id}: alternative explanations of the discrepancy solve the finding`, () => {
    for (const explanation of answers[item.id]) {
      const result = evaluate(item.id, explanation);
      assert.equal(result.progression.completedCount, 1, explanation);
      assert.equal(result.totalScore, 15, explanation);
    }
  });
}

test('verdict, length, distinctness and previously verified progression remain enforced', () => {
  assert.equal(evaluate('E-01', answers['E-01'][0], 'legitimate').progression.completedCount, 0);
  assert.equal(evaluate('E-01', 'bad 0', 'suspicious').progression.completedCount, 0);

  const first = evaluate('E-01', answers['E-01'][0]);
  const duplicate = evaluate('E-01', answers['E-01'][1], 'suspicious', first.progressToken);
  assert.equal(duplicate.progression.completedCount, 1);
  assert.equal(duplicate.newlyUnlocked.length, 0);
  const second = evaluate('E-02', answers['E-02'][0], 'suspicious', duplicate.progressToken);
  const failed = evaluate('E-03', 'Thorne badge 2049-02-30', 'suspicious', second.progressToken);
  assert.equal(failed.progression.completedCount, 2);
  const third = evaluate('E-03', answers['E-03'][0], 'suspicious', failed.progressToken);
  assert.equal(third.progression.completedCount, 3);
  assert.equal(third.progression.allSolved, true);
});

test('team submissions use the same validation without altering existing team data', async () => {
  const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const isolatedDir = fs.mkdtempSync(path.join(projectDir, '.team-validation-test-'));
  const databaseUrl = process.env.DATABASE_URL;
  const postgresUrl = process.env.POSTGRES_URL;
  try {
    for (const file of ['analyticsService.js', 'auth.js', 'db.js', 'evaluator.js', 'answerKey.json']) {
      fs.copyFileSync(path.join(projectDir, 'server', file), path.join(isolatedDir, file));
    }
    process.env.DATABASE_URL = '';
    process.env.POSTGRES_URL = '';
    const { registerParticipantTeam, syncParticipantTeamEvent, getParticipantTeamState, buildPublicLeaderboardSnapshot } =
      await import(pathToFileURL(path.join(isolatedDir, 'analyticsService.js')).href);
    const { teamToken } = await registerParticipantTeam({ teamName: 'Test team', memberName: 'Test leader' });
    const submit = (evidenceId, explanation) => syncParticipantTeamEvent({
      teamToken,
      eventType: 'save_finding',
      findings: [{ evidenceId, verdict: 'suspicious', explanation }],
    });

    const copied = await submit('E-01', JSON.stringify(EVIDENCE_ITEMS[0].artifactData));
    assert.equal(copied.progression.completedCount, 0);
    assert.equal(copied.evaluation.newlyUnlocked.length, 0);
    assert.equal((await submit('E-01', answers['E-01'][0])).progression.completedCount, 1);
    assert.equal((await submit('E-01', answers['E-01'][1])).progression.completedCount, 1);
    assert.equal((await submit('E-02', answers['E-02'][0])).progression.completedCount, 2);
    assert.equal((await submit('E-03', answers['E-03'][0])).progression.allSolved, true);
    assert.equal((await getParticipantTeamState(teamToken)).progression.completedCount, 3);

    const leader = await registerParticipantTeam({
      teamName: 'Shared team',
      memberName: 'Leader',
      memberList: ['Member'],
    });
    const member = await registerParticipantTeam({
      mode: 'member',
      teamCode: leader.team.teamId,
      memberName: 'Member',
    });
    const send = (token, evidenceId, explanation) => syncParticipantTeamEvent({
      teamToken: token,
      eventType: 'save_finding',
      findings: [{ evidenceId, verdict: 'suspicious', explanation, submittedBy: 'Forged name' }],
    });
    const wrong = await send(member.teamToken, 'E-01', 'This domain is wrong.');
    assert.equal(wrong.team.findings['E-01'].submittedBy, 'Member');
    assert.ok(Date.parse(wrong.team.findings['E-01'].submittedAt));
    assert.equal(wrong.team.findings['E-01'].solved, false);
    assert.ok(!JSON.stringify(wrong.team).includes('This domain is wrong.'));
    const corrected = await send(leader.teamToken, 'E-01', answers['E-01'][0]);
    const firstShared = corrected.team.findings['E-01'];
    assert.equal(firstShared.submittedBy, 'Leader');
    assert.equal(firstShared.verifiedBy, 'Leader');
    assert.equal(firstShared.badgeTier, 1);
    assert.notEqual(firstShared.submissionId, wrong.team.findings['E-01'].submissionId);
    const lateWrong = await send(member.teamToken, 'E-01', 'This domain is wrong.');
    assert.deepEqual(lateWrong.team.findings['E-01'], firstShared);
    assert.equal(lateWrong.progression.completedCount, 1);

    await Promise.all([
      send(leader.teamToken, 'E-02', answers['E-02'][0]),
      send(member.teamToken, 'E-03', answers['E-03'][0]),
    ]);
    const shared = await getParticipantTeamState(member.teamToken);
    assert.equal(shared.progression.completedCount, 3);
    assert.equal(shared.progression.level, 3);
    assert.equal(shared.team.findings['E-02'].verifiedBy, 'Leader');
    assert.equal(shared.team.findings['E-03'].verifiedBy, 'Member');
    assert.deepEqual(
      Object.values(shared.team.findings).map((finding) => finding.badgeTier).sort(),
      [1, 2, 3]
    );
    assert.deepEqual((await getParticipantTeamState(leader.teamToken)).team.findings, shared.team.findings);
    const publicSnapshot = JSON.stringify(await buildPublicLeaderboardSnapshot());
    assert.ok(!publicSnapshot.includes('Member'));
    assert.ok(!publicSnapshot.includes('submittedBy'));
    assert.ok(!publicSnapshot.includes(answers['E-01'][0]));

    const deletionTeam = await registerParticipantTeam({ teamName: 'Deletion team', memberName: 'Leader' });
    await Promise.all([
      send(deletionTeam.teamToken, 'E-01', 'This domain is wrong.'),
      send(deletionTeam.teamToken, 'E-02', 'This company is wrong.'),
    ]);
    const deleted = await syncParticipantTeamEvent({
      teamToken: deletionTeam.teamToken,
      eventType: 'delete_finding',
      evidenceId: 'E-01',
    });
    assert.equal(deleted.team.findings['E-01'], undefined);
    assert.ok(deleted.team.findings['E-02']);

    const { getTeamById, saveTeamRecord } = await import(pathToFileURL(path.join(isolatedDir, 'db.js')).href);
    const legacy = await getTeamById(deletionTeam.team.teamId);
    delete legacy.itemScores['E-02'].lastSubmission;
    await saveTeamRecord(legacy);
    const legacyState = await getParticipantTeamState(deletionTeam.teamToken);
    assert.equal(legacyState.team.findings['E-02'].submittedAt, null);
    assert.equal(legacyState.team.findings['E-02'].submittedBy, null);
  } finally {
    if (databaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = databaseUrl;
    if (postgresUrl === undefined) delete process.env.POSTGRES_URL;
    else process.env.POSTGRES_URL = postgresUrl;
    fs.rmSync(isolatedDir, { recursive: true, force: true });
  }
});
