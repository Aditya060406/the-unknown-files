import { getParticipantTeamState } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const body =
      req.method === 'POST'
        ? typeof req.body === 'string'
          ? JSON.parse(req.body)
          : req.body || {}
        : {};
    const teamToken =
      req.headers?.['x-team-token'] ||
      url.searchParams.get('teamToken') ||
      body.teamToken ||
      '';
    const result = await getParticipantTeamState(teamToken);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err?.statusCode || 400).json({ error: err?.message || 'State sync failed' });
  }
}
