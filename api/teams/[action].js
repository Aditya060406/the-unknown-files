import {
  getParticipantTeamState,
  registerParticipantTeam,
  removeParticipantTeam,
  syncParticipantTeamEvent,
} from '../../server/analyticsService.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = new URL(req.url || '/', 'http://localhost');
  const actionFromPath = url.pathname.replace(/^\/api\/teams\/?/, '').split('/')[0];
  const action = String(req.query?.action || actionFromPath || '').toLowerCase();

  try {
    const body =
      req.method === 'POST' || req.method === 'DELETE'
        ? typeof req.body === 'string'
          ? JSON.parse(req.body || '{}')
          : req.body || {}
        : {};

    if (action === 'register') {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
      const result = await registerParticipantTeam({
        mode: body.mode,
        teamName: body.teamName,
        memberName: body.memberName,
        members: body.members,
        memberList: body.memberList,
        teamCode: body.teamCode,
      });
      return res.status(201).json(result);
    }

    if (action === 'event') {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
      const result = await syncParticipantTeamEvent({
        teamToken: body.teamToken,
        eventType: body.eventType,
        evidenceId: body.evidenceId,
        findings: body.findings,
        progressToken: body.progressToken,
      });
      return res.status(200).json(result);
    }

    if (action === 'state') {
      if (req.method !== 'GET' && req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
      }
      const teamToken =
        req.headers?.['x-team-token'] ||
        url.searchParams.get('teamToken') ||
        body.teamToken ||
        '';
      const result = await getParticipantTeamState(teamToken);
      return res.status(200).json(result);
    }

    if (action === 'remove') {
      if (req.method !== 'POST' && req.method !== 'DELETE') {
        return res.status(405).json({ error: 'Method not allowed' });
      }
      const teamToken = req.headers?.['x-team-token'] || body.teamToken || '';
      const result = await removeParticipantTeam(teamToken);
      return res.status(200).json(result);
    }

    return res.status(404).json({ error: 'Unknown team endpoint' });
  } catch (err) {
    return res
      .status(err?.statusCode || 400)
      .json({ error: err?.message || 'Team request failed' });
  }
}
