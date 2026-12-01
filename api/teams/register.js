import { registerParticipantTeam } from '../../server/analyticsService.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const result = await registerParticipantTeam({
      mode: body.mode,
      teamName: body.teamName,
      memberName: body.memberName,
      members: body.members,
      teamCode: body.teamCode,
    });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(201).json(result);
  } catch (err) {
    return res.status(err?.statusCode || 400).json({ error: err?.message || 'Registration failed' });
  }
}
