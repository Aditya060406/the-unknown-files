import { syncParticipantTeamEvent } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const result = await syncParticipantTeamEvent({
      teamToken: body.teamToken,
      eventType: body.eventType,
      evidenceId: body.evidenceId,
      findings: body.findings,
      progressToken: body.progressToken,
    });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err?.statusCode || 400).json({ error: err?.message || 'Sync failed' });
  }
}
