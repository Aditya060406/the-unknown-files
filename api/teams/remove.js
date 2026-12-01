import { removeParticipantTeam } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const teamToken = req.headers?.['x-team-token'] || body.teamToken || '';
    const result = await removeParticipantTeam(teamToken);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err?.statusCode || 400).json({ error: err?.message || 'Remove team failed' });
  }
}
